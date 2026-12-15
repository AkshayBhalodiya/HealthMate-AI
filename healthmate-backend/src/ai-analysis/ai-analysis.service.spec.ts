import { ForbiddenException } from '@nestjs/common';
import {
  FindingStatus,
  ReportStatus,
  ReportType,
  SupportedLanguage,
} from '@healthmate/shared';
import { Types } from 'mongoose';
import { AiAnalysisService } from './ai-analysis.service';

describe('AiAnalysisService', () => {
  it('saves versioned AI analysis and updates report status', async () => {
    const patientId = '507f1f77bcf86cd799439011';
    const reportId = '507f1f77bcf86cd799439055';

    const reportDoc = {
      _id: new Types.ObjectId(reportId),
      patientId: new Types.ObjectId(patientId),
      reportType: ReportType.CBC,
      extractedTextPreview: 'Hemoglobin 13.5 g/dL 12.0 - 16.0',
      status: ReportStatus.ANALYZING,
    };

    const reportModelMock = {
      findOne: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(reportDoc) }),
      findById: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(reportDoc) }),
      findByIdAndUpdate: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({}) }),
    };

    const labResultModelMock = {
      find: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([
          {
            parameterName: 'Hemoglobin',
            observedValue: '13.5',
            unit: 'g/dL',
            referenceRange: '12.0 - 16.0',
            status: FindingStatus.WITHIN_RANGE,
            sourcePage: 1,
          },
        ]),
      }),
    };

    const analysisModelCtor: any = jest.fn().mockImplementation((doc) => ({
      ...doc,
      _id: new Types.ObjectId('507f1f77bcf86cd799439077'),
      save: jest.fn().mockResolvedValue({
        ...doc,
        _id: new Types.ObjectId('507f1f77bcf86cd799439077'),
      }),
    }));
    analysisModelCtor.findOne = jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    });

    const aiProviderMock = {
      isConfigured: () => true,
      getModelName: () => 'gpt-4o-mini',
      analyzeReport: jest.fn().mockResolvedValue({
        reportSummary: 'Your CBC values fall within the supplied reference ranges.',
        language: SupportedLanguage.HI,
        reportType: 'CBC',
        findings: [],
        importantObservations: [],
        doctorDiscussionPoints: [],
        nutritionGuidance: [],
        generalLifestyleGuidance: [],
        limitations: ['Educational information only.'],
        requiresManualReview: false,
      }),
    };

    const service = new AiAnalysisService(
      analysisModelCtor,
      reportModelMock as any,
      labResultModelMock as any,
      aiProviderMock as any,
      {} as any,
      { record: jest.fn() } as any,
    );

    const saved = await service.analyzeReport(reportId, patientId, SupportedLanguage.HI);
    expect(saved.version).toBe(1);
    expect(saved.language).toBe(SupportedLanguage.HI);
    expect(reportModelMock.findByIdAndUpdate).toHaveBeenCalled();
  });

  it('rejects cross-patient access on getAnalysisById', async () => {
    const analysisModelMock: any = {
      findById: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: 'a1',
          patientId: { toString: () => '507f1f77bcf86cd799439099' },
        }),
      }),
    };

    const service = new AiAnalysisService(
      analysisModelMock,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );

    await expect(
      service.getAnalysisById('a1', '507f1f77bcf86cd799439011'),
    ).rejects.toThrow(ForbiddenException);
  });
});
