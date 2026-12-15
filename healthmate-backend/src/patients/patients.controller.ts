import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@healthmate/shared';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UpdatePatientProfileDto } from './dto/update-patient-profile.dto';
import { PatientsService } from './patients.service';

@ApiTags('Patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PATIENT, UserRole.SUPER_ADMIN)
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get authenticated patient health profile' })
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.patientsService.ensureProfile(user.userId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update authenticated patient health profile' })
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePatientProfileDto,
  ) {
    return this.patientsService.updateProfile(user.userId, dto);
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get authenticated patient dashboard overview' })
  async getDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.patientsService.getDashboardSummary(user.userId);
  }
}
