import { FindingStatus, ReportType, SupportedLanguage } from '../constants/enums';

export interface AiFinding {
  parameter: string;
  observedValue: string;
  unit: string;
  referenceRange: string;
  status: FindingStatus;
  explanation: string;
  confidence: 'high' | 'medium' | 'low';
  sourcePage: number;
}

export interface AiReportAnalysisPayload {
  reportSummary: string;
  language: SupportedLanguage;
  reportType: ReportType | string;
  findings: AiFinding[];
  importantObservations: string[];
  doctorDiscussionPoints: string[];
  nutritionGuidance: string[];
  generalLifestyleGuidance: string[];
  limitations: string[];
  requiresManualReview: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
