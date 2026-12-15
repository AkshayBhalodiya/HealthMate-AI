import { apiClient } from './api-client';

export interface ShareRecord {
  _id: string;
  reportId: string;
  recipientType: 'DOCTOR' | 'FAMILY' | 'EXTERNAL';
  recipientEmail?: string;
  canDownload: boolean;
  expiresAt: string;
  revokedAt?: string;
  accessCount: number;
  createdAt: string;
}

export const sharesService = {
  async createShare(payload: {
    reportId: string;
    recipientType: 'DOCTOR' | 'FAMILY' | 'EXTERNAL';
    recipientEmail?: string;
    canDownload?: boolean;
    expiresInHours?: number;
    password?: string;
  }): Promise<{ share: ShareRecord; shareUrl: string; token: string }> {
    const res = await apiClient.post('/shares', payload);
    return res.data.data;
  },

  async listShares(): Promise<ShareRecord[]> {
    const res = await apiClient.get('/shares');
    return res.data.data;
  },

  async revokeShare(id: string): Promise<void> {
    await apiClient.delete(`/shares/${id}`);
  },

  async downloadReportPdf(
    reportId: string,
    kind: 'summary' | 'combined',
    lang = 'en',
  ): Promise<void> {
    const res = await apiClient.get(`/reports/${reportId}/${kind}.pdf`, {
      params: { lang },
      responseType: 'blob',
    });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthmate-${kind}-${reportId}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  },
};
