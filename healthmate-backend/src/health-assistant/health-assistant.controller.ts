import {
  Body,
  Controller,
  Delete,
  Get,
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
import { SendChatMessageDto } from './dto/chat.dto';
import { HealthAssistantService } from './health-assistant.service';

@ApiTags('AI Health Assistant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PATIENT, UserRole.SUPER_ADMIN)
@Controller('ai/chat')
export class HealthAssistantController {
  constructor(private readonly assistantService: HealthAssistantService) {}

  @Post()
  @ApiOperation({ summary: 'Send a message to the AI Health Assistant' })
  async sendMessage(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SendChatMessageDto,
    @Req() req: Request,
  ) {
    return this.assistantService.sendMessage(user.userId, dto, req.ip);
  }

  @Get('history')
  @ApiOperation({ summary: 'List patient AI assistant conversations' })
  async listHistory(@CurrentUser() user: AuthenticatedUser) {
    return this.assistantService.listConversations(user.userId);
  }

  @Get(':conversationId')
  @ApiOperation({ summary: 'Get a specific conversation' })
  async getConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('conversationId') conversationId: string,
  ) {
    return this.assistantService.getConversation(conversationId, user.userId);
  }

  @Delete(':conversationId')
  @ApiOperation({ summary: 'Delete a conversation' })
  async deleteConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('conversationId') conversationId: string,
  ) {
    return this.assistantService.deleteConversation(conversationId, user.userId);
  }
}
