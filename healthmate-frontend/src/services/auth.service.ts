import { apiClient, tokenStorage } from './api-client';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  emailVerified: boolean;
}

export interface AuthResult {
  user: AuthUser;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

export interface PatientProfileData {
  _id: string;
  userId: string;
  dateOfBirth?: string;
  gender?: string;
  heightCm?: number;
  weightKg?: number;
  preferredLanguage: 'en' | 'hi' | 'gu';
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  medicalHistory: string[];
  allergies: string[];
  currentMedications: string[];
  profileCompletionPercent: number;
}

export const authService = {
  async register(payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<AuthResult> {
    const res = await apiClient.post('/auth/register', payload);
    const data: AuthResult = res.data.data;
    tokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
  },

  async login(payload: {
    email: string;
    password: string;
  }): Promise<AuthResult> {
    const res = await apiClient.post('/auth/login', payload);
    const data: AuthResult = res.data.data;
    tokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      tokenStorage.clear();
    }
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post('/auth/forgot-password', { email });
  },

  async getMe(): Promise<AuthUser> {
    const res = await apiClient.get('/users/me');
    const u = res.data.data;
    return {
      id: u._id || u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      emailVerified: Boolean(u.emailVerified),
    };
  },

  async getProfile(): Promise<PatientProfileData> {
    const res = await apiClient.get('/patients/profile');
    return res.data.data;
  },

  async updateProfile(
    payload: Partial<Omit<PatientProfileData, '_id' | 'userId' | 'profileCompletionPercent'>>,
  ): Promise<PatientProfileData> {
    const res = await apiClient.put('/patients/profile', payload);
    return res.data.data;
  },
};
