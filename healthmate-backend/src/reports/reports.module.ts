import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileSecurityService } from '../common/storage/file-security.service';
import { StorageService } from '../common/storage/storage.service';
import { PdfGeneratorModule } from '../pdf-generator/pdf-generator.module';
import { ReportProcessingModule } from '../report-processing/report-processing.module';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Report, ReportSchema } from './schemas/report.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Report.name, schema: ReportSchema }]),
    ReportProcessingModule,
    PdfGeneratorModule,
  ],
  controllers: [ReportsController],
  providers: [ReportsService, FileSecurityService, StorageService],
  exports: [ReportsService, MongooseModule],
})
export class ReportsModule {}
