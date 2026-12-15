import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  AiAnalysis,
  AiAnalysisSchema,
} from '../ai-analysis/schemas/ai-analysis.schema';
import { Doctor, DoctorSchema } from '../doctors/schemas/doctor.schema';
import { Hospital, HospitalSchema } from '../hospitals/schemas/hospital.schema';
import { Report, ReportSchema } from '../reports/schemas/report.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Subscription, SubscriptionSchema } from './schemas/subscription.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Hospital.name, schema: HospitalSchema },
      { name: Doctor.name, schema: DoctorSchema },
      { name: Report.name, schema: ReportSchema },
      { name: AiAnalysis.name, schema: AiAnalysisSchema },
      { name: Subscription.name, schema: SubscriptionSchema },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
