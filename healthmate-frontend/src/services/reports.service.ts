import { apiClient } from './api-client';

export interface MedicalReport {
  _id: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  reportType: string;
  reportDate?: string;
  labName?: string;
  status: string;
  processingError?: string;
  ocrConfidence?: number;
  pageCount?: number;
  latestAnalysisId?: string;
  createdAt: string;
}

export interface ReportListResult {
  items: MedicalReport[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export const reportsService = {
  async uploadReport(
    file: File,
    metadata: { reportType?: string; reportDate?: string; labName?: string },
    onProgress?: (percent: number) => void,
  ): Promise<MedicalReport> {
    const formData = new FormData();
    formData.append('file', file);
    if (metadata.reportType) formData.append('reportType', metadata.reportType);
    if (metadata.reportDate) formData.append('reportDate', metadata.reportDate);
    if (metadata.labName) formData.append('labName', metadata.labName);

    const res = await apiClient.post('/reports/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });
    return res.data.data;
  },

  async listReports(params: {
    page?: number;
    limit?: number;
    reportType?: string;
    status?: string;
    search?: string;
  }): Promise<ReportListResult> {
    const res = await apiClient.get('/reports', { params });
    return res.data.data;
  },

  async getReport(id: string): Promise<MedicalReport> {
    const res = await apiClient.get(`/reports/${id}`);
    return res.data.data;
  },

  async getDownloadUrl(
    id: string,
  ): Promise<{ url: string; expiresInSeconds: number }> {
    const res = await apiClient.get(`/reports/${id}/download-url`);
    return res.data.data;
  },

  async deleteReport(id: string): Promise<void> {
    await apiClient.delete(`/reports/${id}`);
  },
};
