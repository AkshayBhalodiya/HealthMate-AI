import { apiClient } from './api-client';

export interface DashboardReportItem {
  id: string;
  originalFileName: string;
  reportType: string;
  uploadedAt: string;
  status: string;
}

export interface DashboardTimelinePoint {
  date: string;
  parameter: string;
  value: number;
  unit: string;
}

export interface PatientDashboardData {
  profileCompletionPercent: number;
  preferredLanguage: 'en' | 'hi' | 'gu';
  overview: {
    totalReports: number;
    completedAnalyses: number;
    upcomingAppointments: number;
    pendingFollowUps: number;
  };
  recentReports: DashboardReportItem[];
  upcomingAppointments: Array<{
    id: string;
    doctorName: string;
    scheduledAt: string;
    status: string;
  }>;
  timelinePoints: DashboardTimelinePoint[];
}

export const dashboardService = {
  async getPatientDashboard(): Promise<PatientDashboardData> {
    const res = await apiClient.get('/patients/dashboard');
    return res.data.data;
  },
};
