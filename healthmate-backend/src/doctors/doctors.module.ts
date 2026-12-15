import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiAnalysis, AiAnalysisSchema } from '../ai-analysis/schemas/ai-analysis.schema';
import { Appointment, AppointmentSchema } from '../appointments/schemas/appointment.schema';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { DoctorsController } from './doctors.controller';
import { DoctorsService } from './doctors.service';
import { Doctor, DoctorSchema } from './schemas/doctor.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Doctor.name, schema: DoctorSchema },
      { name: Appointment.name, schema: AppointmentSchema },
      { name: User.name, schema: UserSchema },
      { name: Report.name, schema: ReportSchema },
      { name: AiAnalysis.name, schema: AiAnalysisSchema },
    ]),
  ],
  controllers: [DoctorsController],
  providers: [DoctorsService],
  exports: [DoctorsService, MongooseModule],
})
export class DoctorsModule {}
