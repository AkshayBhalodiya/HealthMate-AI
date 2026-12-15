import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@healthmate/shared';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateDepartmentDto, CreateHospitalDto } from './dto/hospital.dto';
import { HospitalsService } from './hospitals.service';

@ApiTags('Hospitals & Departments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.HOSPITAL_ADMIN)
@Controller('admin')
export class HospitalsController {
  constructor(private readonly hospitalsService: HospitalsService) {}

  @Post('hospitals')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Register a new hospital' })
  async createHospital(@Body() dto: CreateHospitalDto) {
    return this.hospitalsService.createHospital(dto);
  }

  @Get('hospitals')
  @ApiOperation({ summary: 'List registered hospitals' })
  async listHospitals() {
    return this.hospitalsService.listHospitals();
  }

  @Post('departments')
  @ApiOperation({ summary: 'Create a hospital department' })
  async createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.hospitalsService.createDepartment(dto);
  }

  @Get('departments')
  @ApiOperation({ summary: 'List hospital departments' })
  async listDepartments(@Query('hospitalId') hospitalId?: string) {
    return this.hospitalsService.listDepartments(hospitalId);
  }
}
