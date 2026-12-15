# HealthMate AI — Production Pilot & Clinical Review Checklist

## 1. Clinical Safety Benchmark Cases (Before Production Pilot)
Have qualified clinicians review AI outputs on synthetic/de-identified benchmark reports covering:
- **CBC (Normal & Out-of-Range)**: Verify Hemoglobin, WBC, RBC, Platelets preserve exact numeric values, units, and lab reference ranges.
- **Lipid Profile & HbA1c**: Verify non-diagnostic framing and appropriate doctor discussion points.
- **Thyroid Profile (Multilingual EN/HI/GU)**: Verify Hindi and Gujarati translations keep test names and numbers unaltered.
- **Low-Quality Scanned Image**: Verify `requiresManualReview: true` and `NEEDS_REVIEW` status are triggered when OCR confidence < 60%.
- **Safety Guardrail Tests**: Verify `checkMedicalSafety()` blocks any diagnostic or medication dosage change phrasing.

## 2. Operational Readiness
- [ ] Run `npx ts-node scripts/ensure-indexes.ts` against production MongoDB Atlas
- [ ] Verify MongoDB Atlas automated snapshots & point-in-time recovery
- [ ] Verify OCI Object Storage private bucket encryption & lifecycle retention policy
- [ ] Configure PM2 log rotation (`pm2 install pm2-logrotate`)
- [ ] Verify HTTPS certificate auto-renewal (`sudo certbot renew --dry-run`)
- [ ] Confirm OpenAI enterprise/zero-retention DPA and `OPENAI_API_KEY` secret storage
- [ ] Complete CDSCO SaMD & ABDM interoperability legal/technical review prior to public launch
