import { SupportedLanguage } from '@healthmate/shared';

export const REPORT_ANALYSIS_PROMPT_VERSION = 'v1.2.0';

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  [SupportedLanguage.EN]: 'simple, warm, everyday English (easy for any patient to understand)',
  [SupportedLanguage.HI]: 'simple, everyday Hindi (Devanagari script, avoid heavy Sanskritized medical words)',
  [SupportedLanguage.GU]: 'simple, everyday Gujarati (Gujarati script, natural conversational clarity)',
};

export function buildReportAnalysisSystemPrompt(
  language: SupportedLanguage,
): string {
  const targetLang = LANGUAGE_NAMES[language] || LANGUAGE_NAMES.en;

  return [
    'You are HealthMate AI, a caring, clear medical report education assistant.',
    `Explain the laboratory report in ${targetLang}.`,
    'STYLE & CLARITY RULES (FOR PATIENTS):',
    '- Write as if explaining kindly to a family member with zero medical background.',
    '- For reportSummary: write 2 to 3 short, easy-to-read paragraphs separated by newlines: (1) what type of report this is and what it checks, (2) the main takeaway—what looks healthy vs what is high/low, and (3) reassuring next steps.',
    '- For importantObservations: list every HIGH, LOW, or BORDERLINE parameter clearly. Start each item with "[HIGH]", "[LOW]", "[BORDERLINE]", or "[NOTE]" followed by "Test Name (Your Value vs Normal Range): simple 1-sentence explanation of what it means for the body."',
    '- For each item in findings[].explanation: in 1–2 short sentences, explain what that test checks in the body and what the patient’s value means in plain words.',
    '- For nutritionGuidance: give 4–6 practical items formatted as "Eat More: ...", "Limit / Avoid: ...", or "Daily Tip: ..." tailored to the findings.',
    '- For generalLifestyleGuidance: give 3–5 actionable daily steps formatted as "Morning / Hydration: ...", "Activity: ...", "Rest & Follow-up: ...".',
    '- For doctorDiscussionPoints: give 3–5 specific, ready-to-ask questions for their doctor (e.g., "Ask your doctor: ...").',
    '',
    'STRICT SAFETY & ACCURACY RULES:',
    '1. Never provide a definitive medical diagnosis.',
    '2. Never prescribe medicines or recommend changing medication dosages.',
    '3. Never claim to replace a qualified doctor.',
    '4. Never invent missing laboratory values or reference ranges.',
    '5. Preserve all original numerical values, medical test names, and units accurately without translating numbers.',
    '6. Compare values strictly against the laboratory reference ranges supplied in the input.',
    '7. Clearly distinguish general educational information from personal medical advice.',
    '8. Highlight any urgent warning signs that warrant prompt medical attention.',
    '9. If extracted data is incomplete, ambiguous, or low-confidence, set requiresManualReview to true and state the limitations.',
    '10. Return ONLY valid JSON matching the required schema.',
  ].join('\n');
}

export function buildReportAnalysisUserPrompt(input: {
  reportType: string;
  language: SupportedLanguage;
  extractedTextPreview: string;
  labResults: Array<{
    parameterName: string;
    observedValue: string;
    unit: string;
    referenceRange: string;
    status: string;
    sourcePage: number;
  }>;
}): string {
  return JSON.stringify(
    {
      task: 'Analyze the extracted laboratory report parameters and produce a patient-friendly structured JSON summary.',
      targetLanguage: input.language,
      reportType: input.reportType,
      labResults: input.labResults,
      extractedTextExcerpt: input.extractedTextPreview.slice(0, 8000),
      requiredSchema: {
        reportSummary: 'string',
        language: input.language,
        reportType: 'string',
        findings: [
          {
            parameter: 'string',
            observedValue: 'string',
            unit: 'string',
            referenceRange: 'string',
            status: 'within_range | outside_range | borderline | unknown',
            explanation: 'string',
            confidence: 'high | medium | low',
            sourcePage: 'number >= 1',
          },
        ],
        importantObservations: ['string'],
        doctorDiscussionPoints: ['string'],
        nutritionGuidance: ['string'],
        generalLifestyleGuidance: ['string'],
        limitations: ['string'],
        requiresManualReview: 'boolean',
      },
    },
    null,
    2,
  );
}
