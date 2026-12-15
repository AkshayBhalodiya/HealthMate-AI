import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiAnalysisModule } from '../ai-analysis/ai-analysis.module';
import { LabResult, LabResultSchema } from '../reports/schemas/lab-result.schema';
import { ReportsModule } from '../reports/reports.module';
import { HealthAssistantController } from './health-assistant.controller';
import { HealthAssistantService } from './health-assistant.service';
import {
  Conversation,
  ConversationSchema,
} from './schemas/conversation.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Conversation.name, schema: ConversationSchema },
      { name: LabResult.name, schema: LabResultSchema },
    ]),
    AiAnalysisModule,
    ReportsModule,
  ],
  controllers: [HealthAssistantController],
  providers: [HealthAssistantService],
  exports: [HealthAssistantService],
})
export class HealthAssistantModule {}
