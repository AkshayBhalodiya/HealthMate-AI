import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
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
import { AccessShareDto, CreateShareDto } from './dto/create-share.dto';
import { SharingService } from './sharing.service';

@ApiTags('Sharing')
@Controller('shares')
export class SharingController {
  constructor(private readonly sharingService: SharingService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create an expiring secure share link for a report' })
  async createShare(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateShareDto,
    @Req() req: Request,
  ) {
    return this.sharingService.createShare(user.userId, dto, req.ip);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List report share links created by the patient' })
  async listShares(@CurrentUser() user: AuthenticatedUser) {
    return this.sharingService.listSharesForPatient(user.userId);
  }

  @Get('public/:token')
  @ApiOperation({ summary: 'Access a shared report via expiring token' })
  async getPublicShare(@Param('token') token: string, @Req() req: Request) {
    return this.sharingService.accessSharedReport(
      token,
      undefined,
      req.ip,
      req.headers['user-agent'],
    );
  }

  @Post('public/:token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Access a password-protected shared report' })
  async accessProtectedShare(
    @Param('token') token: string,
    @Body() dto: AccessShareDto,
    @Req() req: Request,
  ) {
    return this.sharingService.accessSharedReport(
      token,
      dto.password,
      req.ip,
      req.headers['user-agent'],
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.PATIENT, UserRole.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a report share link' })
  async revokeShare(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.sharingService.revokeShare(id, user.userId, req.ip);
  }
}
