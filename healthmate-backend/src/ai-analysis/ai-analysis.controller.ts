import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SupportedLanguage, UserRole } from '@healthmate/shared';
import { Request } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { MAX_REPORT_FILE_SIZE_BYTES } from '../common/storage/file-security.service';
import { AiAnalysisService } from './ai-analysis.service';
import { AnalyzeReportDto } from './dto/analyze-report.dto';

@ApiTags('AI Analysis')
@Controller('ai')
export class AiAnalysisController {
  constructor(private readonly aiAnalysisService: AiAnalysisService) {}

  @Post('public/analyze')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Analyze a medical report without login (ephemeral, not stored)',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_REPORT_FILE_SIZE_BYTES },
    }),
  )
  async analyzeGuest(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: AnalyzeReportDto,
  ) {
    return this.aiAnalysisService.analyzeGuestReport(
      file,
      dto.language || SupportedLanguage.EN,
    );
  }

  @Post('analyze/:reportId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Analyze an extracted medical report with AI' })
  async analyzeReport(
    @CurrentUser() user: AuthenticatedUser,
    @Param('reportId') reportId: string,
    @Body() dto: AnalyzeReportDto,
    @Req() req: Request,
  ) {
    return this.aiAnalysisService.analyzeReport(
      reportId,
      user.userId,
      dto.language || SupportedLanguage.EN,
      req.ip,
    );
  }

  @Get('analysis/:analysisId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get a specific AI analysis version' })
  async getAnalysis(
    @CurrentUser() user: AuthenticatedUser,
    @Param('analysisId') analysisId: string,
  ) {
    return this.aiAnalysisService.getAnalysisById(analysisId, user.userId);
  }

  @Get('reports/:reportId/analyses')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all AI analysis versions for a report' })
  async listForReport(
    @CurrentUser() user: AuthenticatedUser,
    @Param('reportId') reportId: string,
  ) {
    return this.aiAnalysisService.listAnalysesForReport(reportId, user.userId);
  }
}
