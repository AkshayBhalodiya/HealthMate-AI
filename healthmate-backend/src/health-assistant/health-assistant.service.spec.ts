import { BadGatewayException, ForbiddenException } from '@nestjs/common';
import { SupportedLanguage } from '@healthmate/shared';
import { Types } from 'mongoose';
import { HealthAssistantService } from './health-assistant.service';

describe('HealthAssistantService', () => {
  const patientId = '507f1f77bcf86cd799439011';
  const otherPatientId = '507f1f77bcf86cd799439099';

  it('rejects attempts to attach reports owned by another patient', async () => {
    const reportModelMock = {
      find: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([
          {
            _id: new Types.ObjectId('507f1f77bcf86cd799439055'),
            patientId: new Types.ObjectId(otherPatientId),
          },
        ]),
      }),
    };

    const service = new HealthAssistantService(
      {} as any,
      reportModelMock as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );

    await expect(
      service.sendMessage(patientId, {
        message: 'Explain this report',
        authorizedReportIds: ['507f1f77bcf86cd799439055'],
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('persists conversation messages when response passes safety checks', async () => {
    const convCtor: any = jest.fn().mockImplementation((doc) => ({
      ...doc,
      _id: new Types.ObjectId('507f1f77bcf86cd799439088'),
      save: jest.fn().mockImplementation(async function (this: any) {
        return this;
      }),
    }));

    const aiProviderMock = {
      chat: jest
        .fn()
        .mockResolvedValue(
          'Hemoglobin measures the oxygen-carrying protein in red blood cells. Please discuss your results with your doctor.',
        ),
    };

    const service = new HealthAssistantService(
      convCtor,
      { find: jest.fn() } as any,
      {} as any,
      {} as any,
      aiProviderMock as any,
      { record: jest.fn() } as any,
    );

    const saved = await service.sendMessage(patientId, {
      message: 'What does Hemoglobin measure?',
      language: SupportedLanguage.EN,
    });

    expect(saved.messages).toHaveLength(2);
    expect(saved.messages[0].role).toBe('user');
    expect(saved.messages[1].role).toBe('assistant');
  });

  it('blocks unsafe assistant replies containing medication dosage changes', async () => {
    const aiProviderMock = {
      chat: jest
        .fn()
        .mockResolvedValue('You should stop taking your medication right now.'),
    };

    const service = new HealthAssistantService(
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      aiProviderMock as any,
      { record: jest.fn() } as any,
    );

    await expect(
      service.sendMessage(patientId, { message: 'Should I stop my pills?' }),
    ).rejects.toThrow(BadGatewayException);
  });
});
