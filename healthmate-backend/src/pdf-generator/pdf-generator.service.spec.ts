import { FindingStatus, SupportedLanguage } from '@healthmate/shared';
import { Types } from 'mongoose';
import { PdfGeneratorService } from './pdf-generator.service';

describe('PdfGeneratorService', () => {
  it('generates a valid PDF buffer for an AI report summary', async () => {
    const patientId = '507f1f77bcf86cd799439011';
    const reportId = '507f1f77bcf86cd799439055';

    const reportModelMock = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          _id: new Types.ObjectId(reportId),
          patientId: new Types.ObjectId(patientId),
          originalFileName: 'cbc.pdf',
          reportType: 'CBC',
          reportDate: new Date('2026-12-01'),
        }),
      }),
    };

    const analysisModelMock = {
      findOne: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            version: 1,
            language: SupportedLanguage.EN,
            promptVersion: 'v1.0.0',
            reportSummary: 'All tested values fall within supplied ranges.',
            findings: [
              {
                parameter: 'Hemoglobin',
                observedValue: '13.5',
                unit: 'g/dL',
                referenceRange: '12-16',
                status: FindingStatus.WITHIN_RANGE,
                explanation: 'Within supplied range.',
              },
            ],
            doctorDiscussionPoints: ['Ask about routine annual follow-up.'],
            nutritionGuidance: ['Balanced diet.'],
            generalLifestyleGuidance: [],
            limitations: ['Educational only.'],
          }),
        }),
      }),
    };

    const service = new PdfGeneratorService(
      reportModelMock as any,
      analysisModelMock as any,
      { find: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }) } as any,
      { findById: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({ fullName: 'Aarav Patel' }) }) } as any,
      {} as any,
    );

    const buffer = await service.generateSummaryPdf(reportId, patientId);
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.slice(0, 5).toString('utf8')).toBe('%PDF-');
  });
});
