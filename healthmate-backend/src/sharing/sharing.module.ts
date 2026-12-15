import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiAnalysis, AiAnalysisSchema } from '../ai-analysis/schemas/ai-analysis.schema';
import { StorageService } from '../common/storage/storage.service';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { Share, ShareSchema } from './schemas/share.schema';
import { SharingController } from './sharing.controller';
import { SharingService } from './sharing.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Share.name, schema: ShareSchema },
      { name: Report.name, schema: ReportSchema },
      { name: AiAnalysis.name, schema: AiAnalysisSchema },
    ]),
  ],
  controllers: [SharingController],
  providers: [SharingService, StorageService],
  exports: [SharingService],
})
export class SharingModule {}
