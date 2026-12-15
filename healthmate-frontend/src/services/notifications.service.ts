import { apiClient } from './api-client';

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ConsentPreference {
  consentType:
    | 'DATA_PROCESSING'
    | 'AI_ANALYSIS'
    | 'EMAIL_NOTIFICATIONS'
    | 'DOCTOR_SHARING';
  granted: boolean;
  version: string;
  updatedAt: string | null;
}

export const notificationsService = {
  async list(page = 1, limit = 20): Promise<{
    items: NotificationItem[];
    unreadCount: number;
    meta: { page: number; limit: number; total: number };
  }> {
    const res = await apiClient.get('/notifications', {
      params: { page, limit },
    });
    return res.data.data;
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  },

  async getConsents(): Promise<ConsentPreference[]> {
    const res = await apiClient.get('/consents');
    return res.data.data;
  },

  async updateConsent(
    consentType: ConsentPreference['consentType'],
    granted: boolean,
  ): Promise<void> {
    await apiClient.put('/consents', { consentType, granted });
  },
};
