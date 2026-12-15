import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import { UserRole } from '@healthmate/shared';
import request from 'supertest';
import { AdminController } from '../src/admin/admin.controller';
import { AdminService } from '../src/admin/admin.service';
import { JwtStrategy } from '../src/auth/strategies/jwt.strategy';
import { DoctorsController } from '../src/doctors/doctors.controller';
import { DoctorsService } from '../src/doctors/doctors.service';
import { ReportsController } from '../src/reports/reports.controller';
import { ReportsService } from '../src/reports/reports.service';
import { ReportExtractionService } from '../src/report-processing/report-extraction.service';
import { PdfGeneratorService } from '../src/pdf-generator/pdf-generator.service';

describe('Security & RBAC (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({}),
      ],
      controllers: [ReportsController, DoctorsController, AdminController],
      providers: [
        JwtStrategy,
        { provide: ReportsService, useValue: { findAllForPatient: jest.fn().mockResolvedValue({ items: [] }) } },
        { provide: ReportExtractionService, useValue: {} },
        { provide: PdfGeneratorService, useValue: {} },
        { provide: DoctorsService, useValue: { getAssignedPatients: jest.fn().mockResolvedValue([]) } },
        { provide: AdminService, useValue: { getAnalytics: jest.fn().mockResolvedValue({ totalUsers: 1 }) } },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
    jwtService = moduleRef.get(JwtService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects unauthenticated requests with 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/reports').expect(401);
    await request(app.getHttpServer()).get('/api/v1/admin/analytics').expect(401);
    await request(app.getHttpServer()).get('/api/v1/doctor/patients').expect(401);
  });

  it('enforces RBAC: rejects PATIENT accessing doctor or admin routes with 403', async () => {
    const patientToken = await jwtService.signAsync(
      { sub: '507f1f77bcf86cd799439011', email: 'p@test.com', role: UserRole.PATIENT },
      { secret: 'dev-only-jwt-secret-change-in-production' },
    );

    await request(app.getHttpServer())
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${patientToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/v1/doctor/patients')
      .set('Authorization', `Bearer ${patientToken}`)
      .expect(403);
  });

  it('allows SUPER_ADMIN to access admin analytics', async () => {
    const adminToken = await jwtService.signAsync(
      { sub: '507f1f77bcf86cd799439001', email: 'a@test.com', role: UserRole.SUPER_ADMIN },
      { secret: 'dev-only-jwt-secret-change-in-production' },
    );

    await request(app.getHttpServer())
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });
});
