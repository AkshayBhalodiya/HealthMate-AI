# HealthMate AI — Technical Architecture

## 1. System Overview

HealthMate AI is a modular-monolith healthcare and personal health record (PHR) platform built with a **Next.js (App Router)** frontend, a **NestJS** backend REST API, **MongoDB Atlas** for persistence, **Redis + BullMQ** for asynchronous document processing and AI analysis, **Oracle Cloud Object Storage** (S3-compatible private buckets) for encrypted document storage, and **OpenAI** (behind a provider abstraction) for structured medical report analysis and multilingual conversational assistance.

**Infrastructure Constraint:** No Docker or container runtimes are used. Deployment targets **Oracle Linux** directly using **Node.js LTS**, **npm**, **PM2**, **Nginx** (reverse proxy + Let's Encrypt HTTPS), and **GitHub Actions**.

```
+-----------------------+        HTTPS        +---------------------------+
|   Next.js Frontend    | <-----------------> |   Nginx Reverse Proxy     |
| (App Router, Port 3000)                     |   (TLS / Let's Encrypt)   |
+-----------------------+                     +-------------+-------------+
                                                            |
                                                            v
+-----------------------+      REST /v1       +---------------------------+
|   Oracle Cloud        | <------------------ |   NestJS Backend API      |
|   Object Storage      |   (Signed URLs)     |   (Modular Monolith, 4000)|
+-----------------------+                     +---+-------------------+---+
                                                  |                   |
                                                  v                   v
                                        +----------------+   +----------------+
                                        | MongoDB Atlas  |   | Redis + BullMQ |
                                        | (Mongoose)     |   | (Async Jobs)   |
                                        +----------------+   +--------+-------+
                                                                      |
                                                                      v
                                                             +----------------+
                                                             | Report Worker  |
                                                             | PDF/OCR + AI   |
                                                             +----------------+
```

## 2. Repository Structure

```
HealthMate AI/
├── healthmate-frontend/          # Next.js App Router + TypeScript + Tailwind + shadcn/ui
│   ├── src/
│   │   ├── app/                  # App Router pages (patient, doctor, admin)
│   │   ├── components/           # Shared UI & domain components
│   │   ├── features/             # Feature-sliced modules (auth, reports, ai-assistant, etc.)
│   │   ├── hooks/                # Custom React hooks & TanStack Query hooks
│   │   ├── services/             # Typed Axios API client & endpoint wrappers
│   │   ├── lib/                  # Utilities, i18n helpers, formatters, Zod schemas
│   │   └── types/                # Frontend-specific TypeScript types
│   └── public/                   # Static assets
├── healthmate-backend/           # NestJS Modular Monolith + TypeScript
│   ├── src/
│   │   ├── auth/                 # JWT, refresh tokens, RBAC guards, password hashing
│   │   ├── users/                # User accounts & status management
│   │   ├── patients/             # Patient profiles, allergies, medications, emergency contacts
│   │   ├── doctors/              # Doctor profiles & clinical access (Phase 13)
│   │   ├── hospitals/            # Hospital & department management (Phase 14)
│   │   ├── appointments/         # Appointment scheduling (Phase 13/14)
│   │   ├── medical-records/      # Longitudinal medical record timeline
│   │   ├── reports/              # Report metadata, upload orchestration, signed URLs
│   │   ├── report-processing/    # BullMQ queues, PDF text extraction, OCR, malware scan
│   │   ├── ai-analysis/          # OpenAI provider abstraction, prompt versioning, Zod validation
│   │   ├── health-assistant/     # Context-aware multilingual AI chat
│   │   ├── prescriptions/        # Prescription records (Phase 13)
│   │   ├── notifications/        # In-app & email notifications
│   │   ├── pdf-generator/        # Original, AI Summary, and Combined PDF generation
│   │   ├── sharing/              # Expiring share links, access verification, revocation
│   │   ├── consent/              # DPDP-aligned consent preferences & history
│   │   ├── audit-logs/           # Immutable sensitive action audit trail
│   │   ├── admin/                # Platform & hospital administration endpoints
│   │   ├── common/               # Filters, interceptors, decorators, storage, crypto utils
│   │   └── config/               # Typed environment configuration & validation
│   ├── test/                     # E2E & integration tests
│   └── scripts/                  # DB index setup & seed scripts
├── healthmate-shared/            # Shared TypeScript types, enums, constants, Zod schemas
│   ├── src/
│   │   ├── types/
│   │   ├── constants/
│   │   └── schemas/
├── infrastructure/
│   ├── nginx/                    # Nginx reverse proxy & TLS configs
│   ├── deployment/               # PM2 ecosystem.config.js & GitHub Actions templates
│   └── scripts/                  # Oracle Linux setup & deploy scripts
├── documentation/                # Architecture, DB, API, security, deployment, testing docs
├── DEVELOPMENT_PROGRESS.md       # Living phase-by-phase progress tracker
├── .env.example                  # Root environment variable reference
└── README.md
```

## 3. Frontend Route Structure (Next.js App Router)

### Public & Auth Routes
- `/` — Landing / redirect to dashboard or login
- `/login` — User login
- `/register` — Patient registration
- `/forgot-password` — Password reset flow

### Patient Routes (Authenticated, Role: `PATIENT`)
- `/dashboard` — Overview, recent reports, quick actions, health timeline preview
- `/profile` — Personal health profile (demographics, allergies, medications, language)
- `/medical-history` — Chronological medical records & history
- `/reports` — Report list with search, filter by type/date, status badges
- `/reports/upload` — Drag-and-drop PDF/JPG/PNG upload with progress & validation
- `/reports/[id]` — Report detail view, original document preview/download, share actions
- `/reports/[id]/analysis` — Structured AI analysis, parameter table, multilingual toggle (EN/HI/GU)
- `/health-timeline` — Longitudinal lab value comparison charts (Recharts)
- `/ai-assistant` — Conversational AI health assistant with report context
- `/appointments` — Upcoming and past appointments
- `/shared-records` — Manage active share links, access logs, revoke access
- `/notifications` — Notification center & preferences
- `/settings` — Account security, language, consent, data export/deletion

### Doctor Routes (Role: `DOCTOR`)
- `/doctor/dashboard`, `/doctor/patients`, `/doctor/patients/[id]`, `/doctor/appointments`, `/doctor/prescriptions`, `/doctor/reports`, `/doctor/profile`

### Admin Routes (Roles: `SUPER_ADMIN`, `HOSPITAL_ADMIN`)
- `/admin/dashboard`, `/admin/hospitals`, `/admin/doctors`, `/admin/patients`, `/admin/departments`, `/admin/laboratories`, `/admin/billing`, `/admin/users`, `/admin/roles`, `/admin/audit-logs`

## 4. Backend Module Structure (NestJS)

Each domain is an encapsulated NestJS module with `controller`, `service`, `dto/`, and `schemas/` (where applicable). Controllers handle HTTP routing, DTO validation, and RBAC guards only; business logic lives strictly in services.

- **Cross-Cutting Concerns (`common/`)**:
  - `JwtAuthGuard` + `RolesGuard` + `@Roles(...)` decorator
  - `OwnershipGuard` / service-level ownership verification on every patient resource
  - Global `HttpExceptionFilter` for standardized `{ success, statusCode, message, error, timestamp, path }` responses
  - `TransformInterceptor` for consistent `{ success: true, data, meta }` envelopes
  - `AuditLogInterceptor` / `AuditLogsService` for sensitive reads, shares, downloads, and mutations
  - `StorageService` abstracting Oracle Cloud Object Storage (S3-compatible) with local encrypted/private dev fallback when OCI keys are not configured

## 5. Key Architectural Decisions

1. **Modular Monolith over Microservices**: Keeps deployment simple on Oracle Linux + PM2 while maintaining strict module boundaries so workers or domains can be extracted later if needed.
2. **Asynchronous Report Pipeline (BullMQ + Redis)**: File upload returns immediately (`202 Accepted` / `201 Created`) with status `uploaded`/`queued`, preventing HTTP timeouts during OCR and LLM calls.
3. **Strict AI Output Validation**: All AI responses use OpenAI Structured Outputs and are validated against Zod schemas before persistence. Prompt templates are versioned in `healthmate-backend/src/ai-analysis/prompts/` alongside `promptVersion` stored on every `aiAnalyses` document.
4. **Zero Binary Blobs in MongoDB**: Uploaded PDFs/images live exclusively in private Object Storage; MongoDB stores only metadata, `storageKey`, SHA-256 checksums (for duplicate detection), and signed-URL generation parameters.
5. **Medical Safety Guardrails**: No diagnosis, no prescribing, no dosage changes, no invented values, mandatory disclaimers, and `requiresManualReview` flagging when OCR confidence or extraction completeness is low.
