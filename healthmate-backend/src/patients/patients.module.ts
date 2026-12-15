import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import {
  PatientProfile,
  PatientProfileSchema,
} from './schemas/patient-profile.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PatientProfile.name, schema: PatientProfileSchema },
      { name: Report.name, schema: ReportSchema },
    ]),
  ],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService, MongooseModule],
})
export class PatientsModule {}
