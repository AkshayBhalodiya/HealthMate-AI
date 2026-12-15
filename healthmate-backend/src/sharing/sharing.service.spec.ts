import { GoneException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { Types } from 'mongoose';
import { ShareRecipientType } from './schemas/share.schema';
import { SharingService } from './sharing.service';

describe('SharingService', () => {
  const patientId = '507f1f77bcf86cd799439011';

  it('rejects expired and revoked share links', async () => {
    const shareModelMock: any = {
      findOne: jest
        .fn()
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              revokedAt: new Date(),
              expiresAt: new Date(Date.now() + 10000),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              revokedAt: undefined,
              expiresAt: new Date(Date.now() - 10000),
            }),
          }),
        }),
    };

    const service = new SharingService(
      shareModelMock,
      {} as any,
      {} as any,
      {} as any,
      { record: jest.fn() } as any,
      { get: () => 'http://localhost:3000' } as any,
    );

    await expect(service.accessSharedReport('tok1')).rejects.toThrow(GoneException);
    await expect(service.accessSharedReport('tok2')).rejects.toThrow(GoneException);
  });

  it('verifies password on password-protected share links', async () => {
    const passwordHash = await argon2.hash('secret123', { type: argon2.argon2id });
    const shareDoc = {
      _id: new Types.ObjectId('507f1f77bcf86cd799439066'),
      reportId: new Types.ObjectId('507f1f77bcf86cd799439055'),
      patientId: new Types.ObjectId(patientId),
      recipientType: ShareRecipientType.DOCTOR,
      canDownload: true,
      passwordHash,
      expiresAt: new Date(Date.now() + 60000),
      accessCount: 0,
      accessHistory: [],
      save: jest.fn().mockResolvedValue(undefined),
    };

    const shareModelMock: any = {
      findOne: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue(shareDoc),
        }),
      }),
    };

    const reportModelMock = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: shareDoc.reportId,
          originalFileName: 'cbc.pdf',
          reportType: 'CBC',
          storageKey: 'patients/1/reports/cbc.pdf',
        }),
      }),
    };

    const analysisModelMock = {
      findOne: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
      }),
    };

    const service = new SharingService(
      shareModelMock,
      reportModelMock as any,
      analysisModelMock as any,
      { getSignedDownloadUrl: jest.fn().mockResolvedValue('https://signed.url') } as any,
      { record: jest.fn() } as any,
      { get: () => 'http://localhost:3000' } as any,
    );

    await expect(service.accessSharedReport('tok', 'wrong')).rejects.toThrow(
      UnauthorizedException,
    );

    const allowed = await service.accessSharedReport('tok', 'secret123');
    expect(allowed.downloadUrl).toBe('https://signed.url');
    expect(shareDoc.accessCount).toBe(1);
  });
});
