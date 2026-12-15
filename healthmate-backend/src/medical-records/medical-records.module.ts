import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LabResult, LabResultSchema } from '../reports/schemas/lab-result.schema';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { MedicalRecordsController } from './medical-records.controller';
import { MedicalRecordsService } from './medical-records.service';
import {
  MedicalRecord,
  MedicalRecordSchema,
} from './schemas/medical-record.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MedicalRecord.name, schema: MedicalRecordSchema },
      { name: Report.name, schema: ReportSchema },
      { name: LabResult.name, schema: LabResultSchema },
    ]),
  ],
  controllers: [MedicalRecordsController],
  providers: [MedicalRecordsService],
  exports: [MedicalRecordsService],
})
export class MedicalRecordsModule {}
