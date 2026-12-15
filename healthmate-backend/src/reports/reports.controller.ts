import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SupportedLanguage, UserRole } from '@healthmate/shared';
import { Request, Response } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { MAX_REPORT_FILE_SIZE_BYTES } from '../common/storage/file-security.service';
import { PdfGeneratorService } from '../pdf-generator/pdf-generator.service';
import { ReportExtractionService } from '../report-processing/report-extraction.service';
import { ReportQueryDto } from './dto/report-query.dto';
import { UploadReportDto } from './dto/upload-report.dto';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PATIENT, UserRole.SUPER_ADMIN)
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly extractionService: ReportExtractionService,
    private readonly pdfGeneratorService: PdfGeneratorService,
  ) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a medical report (PDF, JPG, PNG)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        reportType: { type: 'string' },
        reportDate: { type: 'string' },
        labName: { type: 'string' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_REPORT_FILE_SIZE_BYTES },
    }),
  )
  async uploadReport(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadReportDto,
    @Req() req: Request,
  ) {
    return this.reportsService.uploadReport(user.userId, file, dto, req.ip);
  }

  @Get()
  @ApiOperation({ summary: 'List patient reports with pagination and filters' })
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ReportQueryDto,
  ) {
    return this.reportsService.findAllForPatient(user.userId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report metadata by ID' })
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.reportsService.findOneOwned(id, user.userId);
  }

  @Get(':id/download-url')
  @ApiOperation({ summary: 'Generate short-lived signed download URL for report' })
  async downloadUrl(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.reportsService.getSignedDownloadUrl(id, user.userId, req.ip);
  }

  @Post(':id/extract')
  @ApiOperation({ summary: 'Run PDF/OCR text extraction and lab parameter parsing' })
  async extractReport(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    await this.reportsService.findOneOwned(id, user.userId);
    return this.extractionService.extractAndValidate(id);
  }

  @Get(':id/lab-results')
  @ApiOperation({ summary: 'Get structured lab results extracted from report' })
  async getLabResults(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    await this.reportsService.findOneOwned(id, user.userId);
    return this.extractionService.getLabResultsForReport(id, user.userId);
  }

  @Get(':id/summary.pdf')
  @ApiOperation({ summary: 'Download AI Summary PDF for report' })
  async downloadSummaryPdf(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Query('lang') lang: SupportedLanguage | undefined,
    @Res() res: Response,
  ) {
    const buffer = await this.pdfGeneratorService.generateSummaryPdf(
      id,
      user.userId,
      lang,
    );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="healthmate-summary-${id}.pdf"`,
      'Content-Length': buffer.length,
    });
    res.send(buffer);
  }

  @Get(':id/combined.pdf')
  @ApiOperation({ summary: 'Download Combined Original + AI Summary PDF' })
  async downloadCombinedPdf(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Query('lang') lang: SupportedLanguage | undefined,
    @Res() res: Response,
  ) {
    const buffer = await this.pdfGeneratorService.generateCombinedPdf(
      id,
      user.userId,
      lang,
    );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="healthmate-combined-${id}.pdf"`,
      'Content-Length': buffer.length,
    });
    res.send(buffer);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a medical report' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.reportsService.softDelete(id, user.userId, req.ip);
  }
}
