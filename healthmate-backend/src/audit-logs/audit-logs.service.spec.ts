import { AuditLogsService } from './audit-logs.service';

describe('AuditLogsService', () => {
  it('records audit entries with actor and resource metadata', async () => {
    const saveMock = jest.fn().mockResolvedValue({
      _id: '507f1f77bcf86cd799439022',
      action: 'REPORT_UPLOAD',
    });

    const modelCtor = jest.fn().mockImplementation((doc) => ({
      ...doc,
      save: saveMock,
    }));

    const service = new AuditLogsService(modelCtor as any);
    const result = await service.record({
      actorId: '507f1f77bcf86cd799439011',
      actorRole: 'PATIENT',
      action: 'REPORT_UPLOAD',
      resourceType: 'Report',
      resourceId: 'rep-123',
    });

    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(result.action).toBe('REPORT_UPLOAD');
  });
});
