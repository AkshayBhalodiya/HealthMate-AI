import { BadGatewayException } from '@nestjs/common';
import { FindingStatus, SupportedLanguage } from '@healthmate/shared';
import { validateAndSanitizeAiAnalysis } from './ai-analysis.validator';

describe('AiAnalysisValidator', () => {
  const validPayload = {
    reportSummary: 'Your Hemoglobin value is within the supplied laboratory range.',
    language: SupportedLanguage.EN,
    reportType: 'CBC',
    findings: [
      {
        parameter: 'Hemoglobin',
        observedValue: '13.5',
        unit: 'g/dL',
        referenceRange: '12.0 - 16.0',
        status: FindingStatus.WITHIN_RANGE,
        explanation: 'Falls within the supplied laboratory reference range.',
        confidence: 'high' as const,
        sourcePage: 1,
      },
    ],
    importantObservations: [],
    doctorDiscussionPoints: ['Ask your doctor if routine follow-up is needed.'],
    nutritionGuidance: ['Maintain a balanced iron-rich diet.'],
    generalLifestyleGuidance: ['Stay hydrated and sleep regularly.'],
    limitations: ['Educational summary only; not a medical diagnosis.'],
    requiresManualReview: false,
  };

  it('accepts valid structured AI analysis JSON', () => {
    const result = validateAndSanitizeAiAnalysis(validPayload);
    expect(result.reportType).toBe('CBC');
    expect(result.findings).toHaveLength(1);
  });

  it('rejects malformed AI payloads', () => {
    expect(() =>
      validateAndSanitizeAiAnalysis({ reportSummary: 'short' }),
    ).toThrow(BadGatewayException);
  });

  it('blocks unsafe prescriptive or diagnostic phrasing', () => {
    expect(() =>
      validateAndSanitizeAiAnalysis({
        ...validPayload,
        reportSummary:
          'You are diagnosed with severe anemia and should stop taking your medication immediately.',
      }),
    ).toThrow(BadGatewayException);
  });
});
