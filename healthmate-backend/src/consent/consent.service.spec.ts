import { ConsentService } from './consent.service';
import { ConsentType } from './schemas/consent.schema';

describe('ConsentService', () => {
  it('returns latest consent status per type and defaults missing types to false', async () => {
    const execMock = jest.fn().mockResolvedValue([
      {
        consentType: ConsentType.AI_ANALYSIS,
        granted: true,
        version: '1.0',
        grantedAt: new Date('2026-12-01T00:00:00Z'),
      },
      {
        consentType: ConsentType.AI_ANALYSIS,
        granted: false,
        version: '1.0',
        revokedAt: new Date('2026-11-01T00:00:00Z'),
      },
    ]);

    const modelMock = {
      find: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({ exec: execMock }),
      }),
    };
    const auditMock = { record: jest.fn() };

    const service = new ConsentService(modelMock as any, auditMock as any);
    const prefs = await service.getLatestPreferences('507f1f77bcf86cd799439011');

    const aiPref = prefs.find((p) => p.consentType === ConsentType.AI_ANALYSIS);
    const emailPref = prefs.find(
      (p) => p.consentType === ConsentType.EMAIL_NOTIFICATIONS,
    );
    expect(aiPref?.granted).toBe(true);
    expect(emailPref?.granted).toBe(false);
  });
});
