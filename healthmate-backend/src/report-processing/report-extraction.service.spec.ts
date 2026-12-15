import { ReportStatus, ReportType } from '@healthmate/shared';
import { Types } from 'mongoose';
import { LabParserService } from './lab-parser.service';
import { ReportExtractionService } from './report-extraction.service';

describe('ReportExtractionService', () => {
  it('extracts PDF text, detects report type, saves lab results, and advances status', async () => {
    const saveMock = jest.fn().mockResolvedValue(undefined);
    const reportDoc = {
      _id: new Types.ObjectId('507f1f77bcf86cd799439055'),
      patientId: new Types.ObjectId('507f1f77bcf86cd799439011'),
      mimeType: 'application/pdf',
      storageKey: 'patients/1/reports/cbc.pdf',
      reportType: ReportType.OTHER,
      status: ReportStatus.UPLOADED,
      save: saveMock,
    };

    const reportModelMock = {
      findById: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(reportDoc),
      }),
    };

    const labResultModelMock = {
      deleteMany: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue({}) }),
      insertMany: jest.fn().mockImplementation(async (docs) => docs),
    };

    const service = new ReportExtractionService(
      reportModelMock as any,
      labResultModelMock as any,
      { readPrivateObject: jest.fn().mockResolvedValue(Buffer.from('%PDF-1.7')) } as any,
      {
        extractText: jest.fn().mockResolvedValue({
          text: 'COMPLETE BLOOD COUNT\nHemoglobin 13.5 g/dL 12.0 - 16.0\nPlatelets 250 K/uL 150 - 400',
          pageCount: 1,
          isScannedLikely: false,
        }),
      } as any,
      {} as any,
      new LabParserService(),
    );

    const result = await service.extractAndValidate('507f1f77bcf86cd799439055');
    expect(result.requiresManualReview).toBe(false);
    expect(result.labResults).toHaveLength(2);
    expect(reportDoc.reportType).toBe(ReportType.CBC);
    expect(reportDoc.status).toBe(ReportStatus.ANALYZING);
  });
});
