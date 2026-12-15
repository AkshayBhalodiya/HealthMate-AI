import { FindingStatus, ReportType } from '@healthmate/shared';
import { LabParserService } from './lab-parser.service';

describe('LabParserService', () => {
  const parser = new LabParserService();

  it('detects report type from extracted text', () => {
    expect(parser.detectReportType('COMPLETE BLOOD COUNT (CBC)\nHemoglobin 13.5 g/dL')).toBe(
      ReportType.CBC,
    );
    expect(parser.detectReportType('Thyroid Profile\nTSH 4.9 uIU/mL')).toBe(
      ReportType.THYROID,
    );
    expect(parser.detectReportType('Some generic note')).toBe(ReportType.OTHER);
  });

  it('parses structured lab parameters and evaluates supplied reference ranges', () => {
    const sampleText = [
      'Hemoglobin 13.5 g/dL 12.0 - 16.0',
      'TSH 5.8 uIU/mL 0.4 - 4.2 High',
    ].join('\n');

    const results = parser.parseLabResults(sampleText, 1);
    expect(results).toHaveLength(2);
    expect(results[0].parameterName).toBe('Hemoglobin');
    expect(results[0].status).toBe(FindingStatus.WITHIN_RANGE);
    expect(results[1].parameterName).toBe('TSH');
    expect(results[1].status).toBe(FindingStatus.OUTSIDE_RANGE);
    expect(results[1].labFlag).toBe('High');
  });

  it('flags low OCR confidence or empty extraction for manual review', () => {
    const emptyValidation = parser.validateExtraction([], 'short', 0.4);
    expect(emptyValidation.requiresManualReview).toBe(true);
    expect(emptyValidation.issues.length).toBeGreaterThanOrEqual(2);
  });
});
