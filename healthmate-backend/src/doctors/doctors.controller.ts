import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@healthmate/shared';
import { Request } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { DoctorsService } from './doctors.service';
import { UpdateDoctorProfileDto } from './dto/update-doctor-profile.dto';

@ApiTags('Doctor Portal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('doctor')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get('directory')
  @ApiOperation({ summary: 'List registered doctors for appointment booking' })
  async directory() {
    return this.doctorsService.listVerifiedDoctors();
  }

  @Get('profile')
  @Roles(UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get authenticated doctor profile' })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.doctorsService.getOrCreateProfile(user.userId);
  }

  @Put('profile')
  @Roles(UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update authenticated doctor profile' })
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateDoctorProfileDto,
  ) {
    return this.doctorsService.upsertProfile(user.userId, dto);
  }

  @Get('patients')
  @Roles(UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List patients assigned to authenticated doctor' })
  async listPatients(@CurrentUser() user: AuthenticatedUser) {
    return this.doctorsService.getAssignedPatients(user.userId);
  }

  @Get('patients/:id')
  @Roles(UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get authorized patient record and reports' })
  async getPatient(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') patientId: string,
  ) {
    return this.doctorsService.getAssignedPatientRecord(user.userId, patientId);
  }

  @Post('analyses/:analysisId/review')
  @Roles(UserRole.DOCTOR, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Mark an AI analysis as clinically reviewed' })
  async reviewAnalysis(
    @CurrentUser() user: AuthenticatedUser,
    @Param('analysisId') analysisId: string,
    @Req() req: Request,
  ) {
    return this.doctorsService.markAnalysisReviewed(
      user.userId,
      analysisId,
      req.ip,
    );
  }
}
