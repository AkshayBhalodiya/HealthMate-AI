import { apiClient } from './api-client';
import { MedicalReport } from './reports.service';

export interface DoctorProfile {
  _id: string;
  userId: string;
  specialization: string;
  licenseNumber: string;
  qualifications: string[];
  isVerified: boolean;
}

export interface AppointmentItem {
  _id: string;
  patientId: string;
  doctorId: string;
  scheduledAt: string;
  durationMinutes: number;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  reason?: string;
  notes?: string;
}

export interface PrescriptionItem {
  _id: string;
  patientId: string;
  doctorId: string;
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
  }>;
  diagnosisNotes?: string;
  issuedAt: string;
}

export interface AssignedPatient {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
}

export const doctorService = {
  async listDirectory(): Promise<DoctorProfile[]> {
    const res = await apiClient.get('/doctor/directory');
    return res.data.data;
  },

  async getMyProfile(): Promise<DoctorProfile | null> {
    const res = await apiClient.get('/doctor/profile');
    return res.data.data;
  },

  async updateMyProfile(payload: {
    specialization: string;
    licenseNumber: string;
    qualifications: string[];
  }): Promise<DoctorProfile> {
    const res = await apiClient.put('/doctor/profile', payload);
    return res.data.data;
  },

  async listAssignedPatients(): Promise<AssignedPatient[]> {
    const res = await apiClient.get('/doctor/patients');
    return res.data.data;
  },

  async getPatientRecord(patientId: string): Promise<{
    patient: AssignedPatient;
    reports: MedicalReport[];
  }> {
    const res = await apiClient.get(`/doctor/patients/${patientId}`);
    return res.data.data;
  },

  async listAppointments(): Promise<AppointmentItem[]> {
    const res = await apiClient.get('/appointments');
    return res.data.data;
  },

  async createAppointment(payload: {
    doctorId: string;
    scheduledAt: string;
    reason?: string;
  }): Promise<AppointmentItem> {
    const res = await apiClient.post('/appointments', payload);
    return res.data.data;
  },

  async updateAppointment(
    id: string,
    payload: { status?: AppointmentItem['status']; notes?: string },
  ): Promise<AppointmentItem> {
    const res = await apiClient.patch(`/appointments/${id}`, payload);
    return res.data.data;
  },

  async listPrescriptions(): Promise<PrescriptionItem[]> {
    const res = await apiClient.get('/prescriptions');
    return res.data.data;
  },

  async createPrescription(payload: {
    patientId: string;
    medications: PrescriptionItem['medications'];
    diagnosisNotes?: string;
  }): Promise<PrescriptionItem> {
    const res = await apiClient.post('/prescriptions', payload);
    return res.data.data;
  },
};
