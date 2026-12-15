# HealthMate AI — Requirements Traceability

## Core Patient MVP (Implemented)
1. **Authentication & Health Profile**: Registration, login, refresh token rotation, logout, password reset request, Argon2id hashing, and patient health profile with completion percentage.
2. **Report Upload**: Drag-and-drop PDF/JPG/PNG upload, 15 MB limit, magic-byte validation, malware scan hook, SHA-256 duplicate detection, private OCI Object Storage, BullMQ async queue.
3. **PDF & OCR Extraction**: `pdf-parse` for digital PDFs, `tesseract.js` OCR for images, automatic report type detection, structured parameter extraction, validation & manual review flagging.
4. **AI Medical Report Analysis**: OpenAI provider abstraction, versioned prompts (`v1.0.0`), strict Zod schema validation, medical safety guardrails, English/Hindi/Gujarati explanations.
5. **AI Health Assistant**: Conversational EN/HI/GU assistant scoped strictly to authorized patient reports, conversation history, deletion, and safety checks.
6. **History & Comparison**: Chronological timeline, Recharts trends, side-by-side comparison with unit and reference-range comparability checks.
7. **PDF Generation & Secure Sharing**: Original download, AI Summary PDF, Combined PDF, and expiring revocable optionally password-protected share links.
8. **Notifications & Consents**: Privacy-safe in-app/email notifications and DPDP-aligned consent toggles with immutable audit logs.

## Clinical & Enterprise Expansion (Implemented Foundation)
- **Doctor Portal**: Doctor profile, assigned patient access, clinical review of AI analyses, appointments, and prescriptions.
- **Hospital Administration**: Hospitals, departments, user/role management, billing/subscriptions, platform analytics, and audit log viewer.
