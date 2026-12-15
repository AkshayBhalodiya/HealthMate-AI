import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@healthmate/shared';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { MedicalRecordsService } from './medical-records.service';

@ApiTags('Health Timeline & Comparison')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PATIENT, UserRole.DOCTOR, UserRole.SUPER_ADMIN)
@Controller('health')
export class MedicalRecordsController {
  constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

  @Get('timeline')
  @ApiOperation({ summary: 'Get chronological medical history and lab trends' })
  @ApiQuery({ name: 'parameter', required: false })
  async getTimeline(
    @CurrentUser() user: AuthenticatedUser,
    @Query('parameter') parameter?: string,
  ) {
    return this.medicalRecordsService.getTimeline(user.userId, parameter);
  }

  @Get('compare')
  @ApiOperation({ summary: 'Compare two medical reports side-by-side' })
  @ApiQuery({ name: 'baselineId', required: true })
  @ApiQuery({ name: 'currentId', required: true })
  async compareReports(
    @CurrentUser() user: AuthenticatedUser,
    @Query('baselineId') baselineId: string,
    @Query('currentId') currentId: string,
  ) {
    return this.medicalRecordsService.compareReports(
      user.userId,
      baselineId,
      currentId,
    );
  }
}
