import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StorageService } from '../common/storage/storage.service';
import { LabResult, LabResultSchema } from '../reports/schemas/lab-result.schema';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { LabParserService } from './lab-parser.service';
import { OcrService } from './ocr.service';
import { PdfExtractorService } from './pdf-extractor.service';
import { ReportExtractionService } from './report-extraction.service';
import { ReportProcessingQueueService } from './report-processing.queue';
import { ReportProcessingWorker } from './report-processing.worker';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Report.name, schema: ReportSchema },
      { name: LabResult.name, schema: LabResultSchema },
    ]),
  ],
  providers: [
    ReportProcessingQueueService,
    ReportProcessingWorker,
    PdfExtractorService,
    OcrService,
    LabParserService,
    ReportExtractionService,
    StorageService,
  ],
  exports: [
    ReportProcessingQueueService,
    ReportExtractionService,
    LabParserService,
    PdfExtractorService,
    OcrService,
    MongooseModule,
  ],
})
export class ReportProcessingModule {}
