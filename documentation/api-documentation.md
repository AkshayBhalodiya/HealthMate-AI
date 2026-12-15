# HealthMate AI — REST API Specification (`/api/v1`)

All endpoints are prefixed with `/api/v1`. Swagger/OpenAPI documentation is served at `/api/v1/docs` in non-production (or protected) environments.

## Response Envelope

Success:
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 100 }
}
```

Error:
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2026-12-15T06:42:33.000Z",
  "path": "/api/v1/reports/upload"
}
```

## Endpoints by Module

### Health
- `GET /api/v1/health` — Service & dependency health check

### Auth (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Register patient/user
- `POST /api/v1/auth/verify-email` — Verify email token
- `POST /api/v1/auth/login` — Login & issue access + refresh tokens
- `POST /api/v1/auth/refresh` — Rotate refresh token
- `POST /api/v1/auth/logout` — Revoke refresh token
- `POST /api/v1/auth/forgot-password` — Request password reset
- `POST /api/v1/auth/reset-password` — Reset password with token

### Users & Patients (`/api/v1/users`, `/api/v1/patients`)
- `GET /api/v1/users/me` — Current authenticated user
- `PUT /api/v1/users/me` — Update account details
- `GET /api/v1/patients/profile` — Get patient profile & completion %
- `PUT /api/v1/patients/profile` — Update patient health profile

### Reports (`/api/v1/reports`)
- `POST /api/v1/reports/upload` — Upload PDF/JPG/PNG (`multipart/form-data`), queues BullMQ job
- `GET /api/v1/reports` — Paginated list with filters (`reportType`, `status`, `from`, `to`, `search`)
- `GET /api/v1/reports/:id` — Get report metadata & status (ownership checked)
- `GET /api/v1/reports/:id/download-url` — Short-lived signed URL for original document
- `DELETE /api/v1/reports/:id` — Soft-delete / retention-aware deletion

### AI Analysis (`/api/v1/ai`)
- `POST /api/v1/ai/analyze/:reportId` — Trigger or re-run analysis (supports `language`: `en|hi|gu`)
- `GET /api/v1/ai/analysis/:analysisId` — Get specific analysis version
- `GET /api/v1/ai/reports/:reportId/analyses` — List all analysis versions for a report

### AI Health Assistant (`/api/v1/ai/chat`)
- `POST /api/v1/ai/chat` — Send message with optional `conversationId` & `authorizedReportIds`
- `GET /api/v1/ai/chat/history` — List user conversations
- `GET /api/v1/ai/chat/:conversationId` — Get conversation messages
- `DELETE /api/v1/ai/chat/:conversationId` — Delete conversation

### Health Timeline & Comparison (`/api/v1/health`)
- `GET /api/v1/health/timeline` — Chronological medical records & lab trends
- `GET /api/v1/health/compare` — Compare two reports (`?baselineId=...&currentId=...`)

### PDF Generation (`/api/v1/reports/:id/*.pdf`)
- `GET /api/v1/reports/:id/summary.pdf` — Download AI Summary PDF (`?lang=en|hi|gu`)
- `GET /api/v1/reports/:id/combined.pdf` — Download Original + AI Summary Combined PDF

### Sharing (`/api/v1/shares`)
- `POST /api/v1/shares` — Create expiring share link (doctor/family/external)
- `GET /api/v1/shares` — List shares created by user
- `GET /api/v1/shares/public/:token` — Access shared report (verifies expiry, revocation, optional password)
- `DELETE /api/v1/shares/:id` — Revoke share link

### Consent, Notifications, Audit Logs
- `GET /api/v1/consents` / `PUT /api/v1/consents` — Manage DPDP consent preferences
- `GET /api/v1/notifications` / `PATCH /api/v1/notifications/:id/read`
- `GET /api/v1/audit-logs` — Admin / user audit trail

### Doctor, Appointments & Admin (Phases 13–14)
- `POST /api/v1/appointments`, `GET /api/v1/appointments`, `PATCH /api/v1/appointments/:id`
- `GET /api/v1/doctor/patients`, `POST /api/v1/prescriptions`
- `GET /api/v1/admin/hospitals`, `POST /api/v1/admin/hospitals`, `GET /api/v1/admin/analytics`
