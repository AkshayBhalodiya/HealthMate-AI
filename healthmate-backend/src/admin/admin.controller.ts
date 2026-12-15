import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole, UserStatus } from '@healthmate/shared';
import { IsEnum, IsOptional } from 'class-validator';
import { Request } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminService } from './admin.service';

class UpdateUserAdminDto {
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}

@ApiTags('Administration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.HOSPITAL_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('analytics')
  @ApiOperation({ summary: 'Get platform-wide analytics counts' })
  async getAnalytics() {
    return this.adminService.getAnalytics();
  }

  @Get('users')
  @ApiOperation({
    summary: 'List platform users with optional role, status, and search filters',
  })
  async listUsers(
    @Query() query: PaginationQueryDto,
    @Query('role') role?: UserRole,
    @Query('status') status?: UserStatus,
    @Query('search') search?: string,
  ) {
    return this.adminService.listUsers(query, role, status, search);
  }

  @Patch('users/:id/role-status')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update user role or account status (SUPER_ADMIN)' })
  async updateUser(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') targetUserId: string,
    @Body() dto: UpdateUserAdminDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateUserRoleAndStatus(
      targetUserId,
      actor.userId,
      dto,
      req.ip,
    );
  }

  @Get('subscriptions')
  @ApiOperation({ summary: 'List hospital and patient subscriptions' })
  async listSubscriptions() {
    return this.adminService.listSubscriptions();
  }
}
