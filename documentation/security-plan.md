# HealthMate AI — Security & Privacy Plan

## 1. Threat Model & Core Controls

- **Authentication & Passwords**: Argon2id password hashing (`argon2`), short-lived JWT access tokens (`15m`), rotated hashed refresh tokens (`7d`).
- **Role-Based Access Control (RBAC)**: Enforced at backend via `JwtAuthGuard` + `RolesGuard` + `@Roles(...)` (`PATIENT`, `DOCTOR`, `HOSPITAL_ADMIN`, `SUPER_ADMIN`).
- **Patient-Level Ownership**: Every report, lab result, AI analysis, conversation, notification, and share link verifies `patientId === authenticatedUser.userId` (or explicit doctor/share authorization).
- **File Upload Security**:
  - 15 MB size limit, MIME allowlist (`application/pdf`, `image/jpeg`, `image/png`).
  - Magic-byte signature verification (`FileSecurityService`) to reject spoofed extensions.
  - EICAR and PDF active-script (`/JavaScript`, `/Launch`) malware checks.
  - SHA-256 checksums for duplicate detection.
- **Private Storage & Expiring Signed URLs**: Uploaded documents are stored in private OCI Object Storage (AES-256 at rest) with short-lived signed URLs (`180–300s`). No binary blobs in MongoDB.
- **HTTP Hardening**: `helmet()` security headers, restricted CORS origin, `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`, and global rate limiting (`@nestjs/throttler`).
- **Audit Logging**: Immutable `auditLogs` entries for logins, report uploads, downloads, AI analyses, assistant chats, share creation/access/revocation, consent changes, and admin actions.

## 2. Regulatory & Compliance Alignment

- **Indian DPDP Act**: Explicit consent tracking (`consents` collection) for data processing, AI analysis, email notifications, and doctor sharing; soft-delete and data export workflows.
- **ABDM Interoperability (Roadmap)**: Modular `medicalRecords`, `patients`, and `prescriptions` schemas are structured for future FHIR / ABHA health-ID mapping.
- **CDSCO Software as a Medical Device (SaMD) Safeguards**: HealthMate AI is strictly scoped as an educational and PHR organization tool—prompts and `checkMedicalSafety()` block definitive diagnoses, prescriptions, and medication dosage changes, and surface manual review flags when OCR/extraction confidence is low.
- **AI Data Minimization**: Only necessary lab parameters and excerpts (never raw credentials or unrelated PII) are sent to OpenAI. Review OpenAI zero-data-retention / enterprise DPA terms before production.
