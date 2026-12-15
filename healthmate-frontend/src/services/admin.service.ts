import { apiClient } from './api-client';

export interface AdminAnalytics {
  totalUsers: number;
  totalPatients: number;
  totalDoctors: number;
  totalHospitals: number;
  totalReports: number;
  totalAnalyses: number;
}

export interface HospitalItem {
  _id: string;
  name: string;
  registrationNumber: string;
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
}

export interface DepartmentItem {
  _id: string;
  hospitalId: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface AdminUserItem {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export interface AuditLogItem {
  _id: string;
  actorId?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  createdAt: string;
}

export const adminService = {
  async getAnalytics(): Promise<AdminAnalytics> {
    const res = await apiClient.get('/admin/analytics');
    return res.data.data;
  },

  async listHospitals(): Promise<HospitalItem[]> {
    const res = await apiClient.get('/admin/hospitals');
    return res.data.data;
  },

  async createHospital(payload: {
    name: string;
    registrationNumber: string;
    city?: string;
    state?: string;
  }): Promise<HospitalItem> {
    const res = await apiClient.post('/admin/hospitals', payload);
    return res.data.data;
  },

  async listDepartments(): Promise<DepartmentItem[]> {
    const res = await apiClient.get('/admin/departments');
    return res.data.data;
  },

  async createDepartment(payload: {
    hospitalId: string;
    name: string;
    code: string;
  }): Promise<DepartmentItem> {
    const res = await apiClient.post('/admin/departments', payload);
    return res.data.data;
  },

  async listUsers(
    params?:
      | string
      | {
          role?: string;
          status?: string;
          search?: string;
          page?: number;
          limit?: number;
        },
  ): Promise<{
    items: AdminUserItem[];
    meta?: { page: number; limit: number; total: number };
  }> {
    const normalized = typeof params === 'string' ? { role: params } : params;
    const cleanParams: Record<string, string | number> = {};
    if (normalized?.role) cleanParams.role = normalized.role;
    if (normalized?.status) cleanParams.status = normalized.status;
    if (normalized?.search) cleanParams.search = normalized.search;
    if (normalized?.page) cleanParams.page = normalized.page;
    if (normalized?.limit) cleanParams.limit = normalized.limit;

    const res = await apiClient.get('/admin/users', {
      params: Object.keys(cleanParams).length ? cleanParams : undefined,
    });
    return res.data.data;
  },

  async updateUserRoleStatus(
    id: string,
    payload: { role?: string; status?: string },
  ): Promise<AdminUserItem> {
    const res = await apiClient.patch(`/admin/users/${id}/role-status`, payload);
    return res.data.data;
  },

  async listSubscriptions(): Promise<
    Array<{ _id: string; plan: string; status: string; createdAt: string }>
  > {
    const res = await apiClient.get('/admin/subscriptions');
    return res.data.data;
  },

  async listAuditLogs(): Promise<{ items: AuditLogItem[] }> {
    const res = await apiClient.get('/audit-logs');
    return res.data.data;
  },
};
