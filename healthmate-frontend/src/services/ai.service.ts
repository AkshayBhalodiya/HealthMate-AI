import { apiClient } from './api-client';

export interface AiFindingItem {
  parameter: string;
  observedValue: string;
  unit: string;
  referenceRange: string;
  status: 'within_range' | 'outside_range' | 'borderline' | 'unknown';
  explanation: string;
  confidence: 'high' | 'medium' | 'low';
  sourcePage: number;
}

export interface AiAnalysisRecord {
  _id: string;
  reportId: string;
  reportType?: string;
  version: number;
  language: 'en' | 'hi' | 'gu';
  promptVersion: string;
  modelName: string;
  reportSummary: string;
  findings: AiFindingItem[];
  importantObservations: string[];
  doctorDiscussionPoints: string[];
  nutritionGuidance: string[];
  generalLifestyleGuidance: string[];
  limitations: string[];
  requiresManualReview: boolean;
  createdAt: string;
}

export const aiService = {
  async analyzeReport(
    reportId: string,
    language: 'en' | 'hi' | 'gu',
  ): Promise<AiAnalysisRecord> {
    const res = await apiClient.post(`/ai/analyze/${reportId}`, { language });
    return res.data.data;
  },

  async listReportAnalyses(reportId: string): Promise<AiAnalysisRecord[]> {
    const res = await apiClient.get(`/ai/reports/${reportId}/analyses`);
    return res.data.data;
  },
};
