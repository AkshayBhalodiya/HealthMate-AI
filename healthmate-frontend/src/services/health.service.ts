import { apiClient } from './api-client';
import { MedicalReport } from './reports.service';

export interface TimelineTrendPoint {
  date: string;
  parameter: string;
  normalizedParameter: string;
  value: number;
  unit: string;
  referenceRange: string;
}

export interface TimelineResponse {
  reports: MedicalReport[];
  records: Array<{
    _id: string;
    recordType: string;
    title: string;
    recordDate: string;
    summary?: string;
  }>;
  parameters: string[];
  trendPoints: TimelineTrendPoint[];
}

export interface ReportComparisonResponse {
  baselineReport: { id: string; fileName: string; reportType: string; date: string };
  currentReport: { id: string; fileName: string; reportType: string; date: string };
  comparisons: Array<{
    parameterName: string;
    normalizedParameter: string;
    previousValue: string | null;
    previousUnit: string;
    previousReferenceRange: string;
    currentValue: string | null;
    currentUnit: string;
    currentReferenceRange: string;
    difference: number | null;
    comparable: boolean;
    comparabilityNote: string;
  }>;
}

export const healthService = {
  async getTimeline(parameter?: string): Promise<TimelineResponse> {
    const res = await apiClient.get('/health/timeline', {
      params: parameter ? { parameter } : undefined,
    });
    return res.data.data;
  },

  async compareReports(
    baselineId: string,
    currentId: string,
  ): Promise<ReportComparisonResponse> {
    const res = await apiClient.get('/health/compare', {
      params: { baselineId, currentId },
    });
    return res.data.data;
  },
};
