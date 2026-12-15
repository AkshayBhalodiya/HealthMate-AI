import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AdminModule } from './admin/admin.module';
import { AiAnalysisModule } from './ai-analysis/ai-analysis.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppointmentsModule } from './appointments/appointments.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { AuthModule } from './auth/auth.module';
import configuration from './config/configuration';
import { ConsentModule } from './consent/consent.module';
import { DoctorsModule } from './doctors/doctors.module';
import { HealthAssistantModule } from './health-assistant/health-assistant.module';
import { HospitalsModule } from './hospitals/hospitals.module';
import { MedicalRecordsModule } from './medical-records/medical-records.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PatientsModule } from './patients/patients.module';
import { PdfGeneratorModule } from './pdf-generator/pdf-generator.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { ReportsModule } from './reports/reports.module';
import { SharingModule } from './sharing/sharing.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
      load: [configuration],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 120,
      },
    ]),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri:
          configService.get<string>('mongodbUri') ||
          'mongodb://127.0.0.1:27017/healthmate',
        serverSelectionTimeoutMS: 5000,
      }),
    }),
    UsersModule,
    PatientsModule,
    AuthModule,
    AuditLogsModule,
    ConsentModule,
    ReportsModule,
    AiAnalysisModule,
    HealthAssistantModule,
    MedicalRecordsModule,
    PdfGeneratorModule,
    SharingModule,
    NotificationsModule,
    DoctorsModule,
    AppointmentsModule,
    PrescriptionsModule,
    HospitalsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
