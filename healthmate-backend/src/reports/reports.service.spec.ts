import { ConflictException, ForbiddenException } from '@nestjs/common';
import { ReportStatus } from '@healthmate/shared';
import { FileSecurityService } from '../common/storage/file-security.service';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  const patientId = '507f1f77bcf86cd799439011';
  const otherPatientId = '507f1f77bcf86cd799439099';

  it('rejects duplicate report uploads based on SHA-256 checksum', async () => {
    const reportModelMock = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          originalFileName: 'existing.pdf',
        }),
      }),
    };

    const service = new ReportsService(
      reportModelMock as any,
      new FileSecurityService(),
      { uploadPrivateObject: jest.fn() } as any,
      { enqueueReportProcessing: jest.fn() } as any,
      { record: jest.fn() } as any,
    );

    const file = {
      originalname: 'cbc.pdf',
      mimetype: 'application/pdf',
      size: 1024,
      buffer: Buffer.from('%PDF-1.7\nSample lab report'),
    } as Express.Multer.File;

    await expect(
      service.uploadReport(patientId, file, {}),
    ).rejects.toThrow(ConflictException);
  });

  it('enforces patient ownership on findOneOwned', async () => {
    const reportModelMock = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: 'rep-1',
          patientId: { toString: () => otherPatientId },
          status: ReportStatus.UPLOADED,
        }),
      }),
    };

    const service = new ReportsService(
      reportModelMock as any,
      new FileSecurityService(),
      {} as any,
      {} as any,
      {} as any,
    );

    await expect(service.findOneOwned('rep-1', patientId)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
