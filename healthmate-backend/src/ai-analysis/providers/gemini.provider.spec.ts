import { ConfigService } from '@nestjs/config';
import { FindingStatus, SupportedLanguage } from '@healthmate/shared';
import { GeminiProvider } from './gemini.provider';

describe('GeminiProvider', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('parses and validates structured Gemini report analysis JSON', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    reportSummary:
                      'Your Hemoglobin value falls within the supplied laboratory range.',
                    language: SupportedLanguage.EN,
                    reportType: 'CBC',
                    findings: [
                      {
                        parameter: 'Hemoglobin',
                        observedValue: '13.5',
                        unit: 'g/dL',
                        referenceRange: '12-16',
                        status: FindingStatus.WITHIN_RANGE,
                        explanation: 'Within the supplied laboratory range.',
                        confidence: 'high',
                        sourcePage: 1,
                      },
                    ],
                    importantObservations: [],
                    doctorDiscussionPoints: ['Discuss routine follow-up with your doctor.'],
                    nutritionGuidance: ['Maintain a balanced diet.'],
                    generalLifestyleGuidance: ['Stay hydrated.'],
                    limitations: ['Educational summary only.'],
                    requiresManualReview: false,
                  }),
                },
              ],
            },
          },
        ],
      }),
    }) as any;

    const configMock = {
      get: (key: string) =>
        key === 'gemini.apiKey' ? 'test-gemini-key' : 'gemini-2.5-flash',
    } as ConfigService;

    const provider = new GeminiProvider(configMock);
    const result = await provider.analyzeReport({
      reportType: 'CBC',
      language: SupportedLanguage.EN,
      extractedTextPreview: 'Hemoglobin 13.5 g/dL',
      labResults: [],
    });

    expect(result.reportType).toBe('CBC');
    expect(result.findings).toHaveLength(1);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
