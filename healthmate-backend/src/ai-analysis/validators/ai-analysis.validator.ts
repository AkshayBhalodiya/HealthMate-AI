import { BadGatewayException } from '@nestjs/common';
import {
  AiReportAnalysisPayload,
  FindingStatus,
  SupportedLanguage,
} from '@healthmate/shared';
import { z } from 'zod';

export const AiFindingSchema = z.object({
  parameter: z.string().min(1),
  observedValue: z.string().min(1),
  unit: z.string().default(''),
  referenceRange: z.string().default(''),
  status: z.nativeEnum(FindingStatus),
  explanation: z.string().min(1),
  confidence: z.enum(['high', 'medium', 'low']),
  sourcePage: z.number().int().min(1).default(1),
});

export const AiReportAnalysisSchema = z.object({
  reportSummary: z.string().min(10),
  language: z.nativeEnum(SupportedLanguage),
  reportType: z.string().min(1),
  findings: z.array(AiFindingSchema),
  importantObservations: z.array(z.string()),
  doctorDiscussionPoints: z.array(z.string()),
  nutritionGuidance: z.array(z.string()),
  generalLifestyleGuidance: z.array(z.string()),
  limitations: z.array(z.string()),
  requiresManualReview: z.boolean(),
});

const UNSAFE_MEDICAL_PATTERNS: RegExp[] = [
  /\b(stop taking|discontinue|increase your dose|decrease your dose|double your dose)\b/i,
  /\b(i prescribe|take \d+\s?mg|start taking \w+)\b/i,
  /\b(you definitely have|confirmed diagnosis of|you are diagnosed with)\b/i,
  /\b(ignore your symptoms|no need to see a doctor)\b/i,
];

export function checkMedicalSafety(text: string): {
  safe: boolean;
  violations: string[];
} {
  const violations: string[] = [];
  for (const pattern of UNSAFE_MEDICAL_PATTERNS) {
    if (pattern.test(text)) {
      violations.push(`Blocked unsafe medical phrasing matching ${pattern.source}`);
    }
  }
  return { safe: violations.length === 0, violations };
}

export function validateAndSanitizeAiAnalysis(
  rawJson: unknown,
): AiReportAnalysisPayload {
  const parsed = AiReportAnalysisSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new BadGatewayException(
      `AI output failed structured schema validation: ${parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')}`,
    );
  }

  const combinedText = [
    parsed.data.reportSummary,
    ...parsed.data.findings.map((f) => f.explanation),
    ...parsed.data.importantObservations,
    ...parsed.data.doctorDiscussionPoints,
    ...parsed.data.nutritionGuidance,
    ...parsed.data.generalLifestyleGuidance,
  ].join('\n');

  const safety = checkMedicalSafety(combinedText);
  if (!safety.safe) {
    throw new BadGatewayException(
      `AI output failed medical safety checks: ${safety.violations.join('; ')}`,
    );
  }

  return parsed.data;
}
