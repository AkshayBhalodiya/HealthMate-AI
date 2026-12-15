import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ConsentService } from './consent.service';
import { UpdateConsentDto } from './dto/update-consent.dto';

@ApiTags('Consents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('consents')
export class ConsentController {
  constructor(private readonly consentService: ConsentService) {}

  @Get()
  @ApiOperation({ summary: 'Get latest DPDP consent preferences for current user' })
  async getConsents(@CurrentUser() user: AuthenticatedUser) {
    return this.consentService.getLatestPreferences(user.userId);
  }

  @Put()
  @ApiOperation({ summary: 'Grant or revoke a specific consent preference' })
  async updateConsent(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateConsentDto,
    @Req() req: Request,
  ) {
    return this.consentService.setConsent(user.userId, dto, req.ip);
  }
}
