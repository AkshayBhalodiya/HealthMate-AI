# HealthMate AI — MongoDB Database Design

## 1. Design Principles

- **Database**: MongoDB Atlas via Mongoose (`@nestjs/mongoose`).
- **No Binary Storage**: PDFs and images are stored in Oracle Cloud Object Storage; MongoDB stores `storageKey`, `mimeType`, `sizeBytes`, and `checksumSha256`.
- **Separation of Concerns**: Original `reports`, extracted `labResults`, and versioned `aiAnalyses` are stored in separate collections.
- **Ownership & Auditability**: Patient-owned records reference `patientId` (`users._id`) and are indexed for fast, ownership-scoped queries. Sensitive actions emit immutable `auditLogs`.
- **Timestamps**: All collections enable `{ timestamps: true }` (`createdAt`, `updatedAt`).

## 2. Collections & Relationships

```
users (1) ──────< (1) patientProfiles
  │
  ├──────< (N) reports ──────< (N) labResults
  │               │
  │               ├──────< (N) aiAnalyses (versioned)
  │               └──────< (N) shares
  │
  ├──────< (N) medicalRecords
  ├──────< (N) conversations
  ├──────< (N) consents
  ├──────< (N) notifications
  └──────< (N) auditLogs

hospitals (1) ──< (N) departments
  │
  ├──────< (N) doctors ──< (N) appointments ──< (N) prescriptions
  └──────< (1) subscriptions
```

## 3. Collection Schemas & Indexes

### 1. `users`
- Fields: `email` (unique, lowercase), `passwordHash` (Argon2id), `fullName`, `phone`, `role` (`PATIENT | DOCTOR | HOSPITAL_ADMIN | SUPER_ADMIN`), `status` (`ACTIVE | PENDING_VERIFICATION | SUSPENDED | DELETED`), `emailVerified`, `mfaEnabled`, `refreshTokenHash`, `lastLoginAt`
- Indexes: `{ email: 1 }` (unique), `{ role: 1, status: 1 }`

### 2. `patientProfiles`
- Fields: `userId` (ref `users`, unique), `dateOfBirth`, `gender`, `heightCm`, `weightKg`, `preferredLanguage` (`en | hi | gu`), `emergencyContact` (`{ name, relationship, phone }`), `medicalHistory` (`string[]`), `allergies` (`string[]`), `currentMedications` (`string[]`), `profileCompletionPercent`
- Indexes: `{ userId: 1 }` (unique)

### 3. `hospitals`
- Fields: `name`, `registrationNumber` (unique), `address`, `city`, `state`, `phone`, `email`, `adminUserId` (ref `users`), `isActive`
- Indexes: `{ registrationNumber: 1 }` (unique), `{ isActive: 1 }`

### 4. `departments`
- Fields: `hospitalId` (ref `hospitals`), `name`, `code`, `headDoctorId` (ref `doctors`), `isActive`
- Indexes: `{ hospitalId: 1, code: 1 }` (unique compound)

### 5. `doctors`
- Fields: `userId` (ref `users`, unique), `hospitalId` (ref `hospitals`), `departmentId` (ref `departments`), `specialization`, `licenseNumber` (unique), `qualifications` (`string[]`), `isVerified`
- Indexes: `{ userId: 1 }` (unique), `{ licenseNumber: 1 }` (unique), `{ hospitalId: 1 }`

### 6. `appointments`
- Fields: `patientId` (ref `users`), `doctorId` (ref `doctors`), `hospitalId` (ref `hospitals`), `scheduledAt`, `durationMinutes`, `status` (`SCHEDULED | COMPLETED | CANCELLED | NO_SHOW`), `reason`, `notes`
- Indexes: `{ patientId: 1, scheduledAt: -1 }`, `{ doctorId: 1, scheduledAt: 1 }`

### 7. `medicalRecords`
- Fields: `patientId` (ref `users`), `recordType` (`LAB_REPORT | PRESCRIPTION | CLINICAL_NOTE | IMAGING`), `title`, `recordDate`, `reportId` (ref `reports`, optional), `doctorId` (ref `doctors`, optional), `summary`
- Indexes: `{ patientId: 1, recordDate: -1 }`

### 8. `reports`
- Fields: `patientId` (ref `users`), `originalFileName`, `mimeType`, `sizeBytes`, `checksumSha256`, `storageKey`, `reportType` (`CBC | LIPID_PROFILE | LFT | KFT | THYROID | VITAMIN_D | VITAMIN_B12 | BLOOD_GLUCOSE | HBA1C | URINE_ROUTINE | OTHER`), `reportDate`, `labName`, `status` (`uploaded | queued | extracting | validating | analyzing | completed | needs_review | failed`), `processingError`, `ocrConfidence`, `extractedTextPreview`, `pageCount`, `latestAnalysisId` (ref `aiAnalyses`), `deletedAt`
- Indexes: `{ patientId: 1, createdAt: -1 }`, `{ patientId: 1, checksumSha256: 1 }` (duplicate check), `{ status: 1 }`

### 9. `labResults`
- Fields: `reportId` (ref `reports`), `patientId` (ref `users`), `parameterName`, `normalizedParameter`, `observedValue`, `numericValue` (nullable), `unit`, `referenceRange`, `refLow` (nullable), `refHigh` (nullable), `status` (`within_range | outside_range | borderline | unknown`), `labFlag`, `sourcePage`, `testDate`
- Indexes: `{ reportId: 1 }`, `{ patientId: 1, normalizedParameter: 1, testDate: -1 }`

### 10. `aiAnalyses`
- Fields: `reportId` (ref `reports`), `patientId` (ref `users`), `version` (number), `language` (`en | hi | gu`), `promptVersion`, `modelName`, `reportSummary`, `findings` (array), `importantObservations` (`string[]`), `doctorDiscussionPoints` (`string[]`), `nutritionGuidance` (`string[]`), `generalLifestyleGuidance` (`string[]`), `limitations` (`string[]`), `requiresManualReview` (`boolean`), `reviewedByDoctorId` (ref `doctors`, optional)
- Indexes: `{ reportId: 1, version: -1, language: 1 }`, `{ patientId: 1, createdAt: -1 }`

### 11. `conversations`
- Fields: `patientId` (ref `users`), `title`, `language` (`en | hi | gu`), `authorizedReportIds` (`ObjectId[]` ref `reports`), `messages` (`[{ role, content, createdAt, safetyFlagged }]`), `isArchived`
- Indexes: `{ patientId: 1, updatedAt: -1 }`

### 12. `prescriptions`
- Fields: `patientId` (ref `users`), `doctorId` (ref `doctors`), `appointmentId` (ref `appointments`), `medications` (`[{ name, dosage, frequency, duration, instructions }]`), `diagnosisNotes`, `issuedAt`
- Indexes: `{ patientId: 1, issuedAt: -1 }`, `{ doctorId: 1, issuedAt: -1 }`

### 13. `shares`
- Fields: `reportId` (ref `reports`), `patientId` (ref `users`), `recipientType` (`DOCTOR | FAMILY | EXTERNAL`), `recipientEmail`, `recipientUserId` (ref `users`, optional), `tokenHash` (unique), `canDownload` (`boolean`), `passwordHash` (optional), `expiresAt`, `revokedAt`, `accessCount`, `lastAccessedAt`, `accessHistory` (`[{ accessedAt, ipAddress, userAgent }]`)
- Indexes: `{ tokenHash: 1 }` (unique), `{ patientId: 1, createdAt: -1 }`, `{ expiresAt: 1 }`

### 14. `consents`
- Fields: `userId` (ref `users`), `consentType` (`DATA_PROCESSING | AI_ANALYSIS | EMAIL_NOTIFICATIONS | DOCTOR_SHARING`), `granted` (`boolean`), `version`, `grantedAt`, `revokedAt`, `ipAddress`
- Indexes: `{ userId: 1, consentType: 1, createdAt: -1 }`

### 15. `notifications`
- Fields: `userId` (ref `users`), `type`, `title`, `message` (non-sensitive summary), `isRead`, `readAt`, `metadata` (`{ reportId, shareId }`)
- Indexes: `{ userId: 1, isRead: 1, createdAt: -1 }`

### 16. `auditLogs`
- Fields: `actorId` (ref `users`), `actorRole`, `action` (e.g., `REPORT_UPLOAD`, `REPORT_VIEW`, `REPORT_DOWNLOAD`, `SHARE_CREATE`, `SHARE_ACCESS`, `LOGIN_SUCCESS`, `LOGIN_FAILED`), `resourceType`, `resourceId`, `ipAddress`, `userAgent`, `metadata`
- Indexes: `{ actorId: 1, createdAt: -1 }`, `{ resourceType: 1, resourceId: 1, createdAt: -1 }`, `{ createdAt: -1 }`

### 17. `subscriptions`
- Fields: `hospitalId` (ref `hospitals`, optional), `userId` (ref `users`, optional), `plan` (`FREE_PATIENT | PLUS_PATIENT | CLINIC | HOSPITAL_ENTERPRISE`), `status` (`ACTIVE | TRIAL | PAST_DUE | CANCELLED`), `currentPeriodStart`, `currentPeriodEnd`
- Indexes: `{ hospitalId: 1 }`, `{ userId: 1 }`
