# HealthMate AI

AI-powered personal health record, medical report analysis, and hospital management platform.

> **Deployment Model:** Direct Oracle Linux deployment using Node.js LTS, npm, PM2, Nginx, Let's Encrypt HTTPS, and GitHub Actions. **No Docker is used.**

## Repository Structure

- [`healthmate-shared/`](./healthmate-shared) — Shared TypeScript enums, types, constants, and validation schemas
- [`healthmate-backend/`](./healthmate-backend) — NestJS modular monolith REST API (`/api/v1`)
- [`healthmate-frontend/`](./healthmate-frontend) — Next.js (App Router) + Tailwind CSS + TypeScript web application
- [`infrastructure/`](./infrastructure) — Nginx, PM2, Oracle Linux setup, and CI/CD workflows
- [`documentation/`](./documentation) — Architecture, database design, API specification, and guides

## Local Development Setup

1. **Build shared package**
   ```bash
   cd healthmate-shared
   npm install
   npm run build
   ```

2. **Backend (NestJS)**
   ```bash
   cd healthmate-backend
   cp ../.env.example .env
   npm install
   npm run start:dev
   ```
   Swagger docs: `http://localhost:4000/api/v1/docs`

3. **Frontend (Next.js)**
   ```bash
   cd healthmate-frontend
   npm install
   npm run dev
   ```
   App URL: `http://localhost:3000`
