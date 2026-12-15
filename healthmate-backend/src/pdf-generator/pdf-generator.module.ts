import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiAnalysis, AiAnalysisSchema } from '../ai-analysis/schemas/ai-analysis.schema';
import { StorageService } from '../common/storage/storage.service';
import { LabResult, LabResultSchema } from '../reports/schemas/lab-result.schema';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { PdfGeneratorService } from './pdf-generator.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Report.name, schema: ReportSchema },
      { name: AiAnalysis.name, schema: AiAnalysisSchema },
      { name: LabResult.name, schema: LabResultSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  providers: [PdfGeneratorService, StorageService],
  exports: [PdfGeneratorService],
})
export class PdfGeneratorModule {}
