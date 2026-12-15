# HealthMate AI — Testing Guide

## 1. Backend Tests (`healthmate-backend`)

### Unit Tests (Jest)
```bash
cd healthmate-backend
npm test
```
Covers auth (Argon2id, JWT, duplicate registration), patient profile completion, file magic-byte & malware checks, report duplicate & ownership checks, PDF/OCR extraction & lab parsing, AI Zod + safety validation, AI assistant scoping, report comparison & unit mismatch guards, PDF generation, expiring/password-protected sharing, notifications, doctor authorization, appointments, hospitals, and admin analytics.

### End-to-End Tests (Supertest)
```bash
cd healthmate-backend
npm run test:e2e
```
Covers `GET /api/v1/health` and `test/security.e2e-spec.ts` (unauthenticated `401` rejections and RBAC `403` enforcement).

## 2. Frontend Tests (`healthmate-frontend`)

### Typecheck & Lint
```bash
cd healthmate-frontend
npx tsc --noEmit
npm run lint
```

### Component Tests (Jest + React Testing Library)
```bash
cd healthmate-frontend
npm test
```

### Browser E2E Smoke Tests (Playwright)
```bash
cd healthmate-frontend
npx playwright test
```
