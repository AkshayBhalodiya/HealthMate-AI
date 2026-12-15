export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  HOSPITAL_ADMIN = 'HOSPITAL_ADMIN',
  DOCTOR = 'DOCTOR',
  PATIENT = 'PATIENT',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export enum SupportedLanguage {
  EN = 'en',
  HI = 'hi',
  GU = 'gu',
}

export enum ReportStatus {
  UPLOADED = 'uploaded',
  QUEUED = 'queued',
  EXTRACTING = 'extracting',
  VALIDATING = 'validating',
  ANALYZING = 'analyzing',
  COMPLETED = 'completed',
  NEEDS_REVIEW = 'needs_review',
  FAILED = 'failed',
}

export enum ReportType {
  CBC = 'CBC',
  LIPID_PROFILE = 'LIPID_PROFILE',
  LFT = 'LFT',
  KFT = 'KFT',
  THYROID = 'THYROID',
  VITAMIN_D = 'VITAMIN_D',
  VITAMIN_B12 = 'VITAMIN_B12',
  BLOOD_GLUCOSE = 'BLOOD_GLUCOSE',
  HBA1C = 'HBA1C',
  URINE_ROUTINE = 'URINE_ROUTINE',
  OTHER = 'OTHER',
}

export enum FindingStatus {
  WITHIN_RANGE = 'within_range',
  OUTSIDE_RANGE = 'outside_range',
  BORDERLINE = 'borderline',
  UNKNOWN = 'unknown',
}
