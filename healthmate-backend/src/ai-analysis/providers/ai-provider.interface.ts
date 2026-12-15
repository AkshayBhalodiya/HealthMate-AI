import { AiReportAnalysisPayload, SupportedLanguage } from '@healthmate/shared';

export const AI_PROVIDER_TOKEN = 'AI_PROVIDER_TOKEN';

export interface AnalyzeReportRequest {
  reportType: string;
  language: SupportedLanguage;
  extractedTextPreview: string;
  fileBuffer?: Buffer;
  mimeType?: string;
  labResults: Array<{
    parameterName: string;
    observedValue: string;
    unit: string;
    referenceRange: string;
    status: string;
    sourcePage: number;
  }>;
}

export interface ChatCompletionRequest {
  systemPrompt: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface AiProvider {
  isConfigured(): boolean;
  getModelName(): string;
  analyzeReport(request: AnalyzeReportRequest): Promise<AiReportAnalysisPayload>;
  chat(request: ChatCompletionRequest): Promise<string>;
}
