# HealthMate AI — Oracle Cloud Deployment Guide (Oracle Linux, No Docker)

This guide covers direct installation and deployment on **Oracle Cloud Infrastructure (OCI)** running **Oracle Linux 8/9** using **Node.js 20 LTS**, **npm**, **PM2**, **Nginx**, **Certbot (Let's Encrypt HTTPS)**, and **GitHub Actions**.

> **Important:** Do **not** install or use Docker/containers.

## 1. Prerequisites

- OCI Compute VM running Oracle Linux 8 or 9 (ports `22`, `80`, `443` open in OCI Security List / NSG)
- Domain name pointed to the VM public IP (e.g., `healthmate.example.com`)
- MongoDB Atlas cluster with VM IP allowlisted
- OCI Object Storage **private** bucket + S3-compatible Customer Secret Keys (`STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`)
- OpenAI API key (`OPENAI_API_KEY`)

## 2. One-Time Oracle Linux Server Setup

Run [setup-oracle-linux.sh](../infrastructure/scripts/setup-oracle-linux.sh) as `root` or with `sudo`:

```bash
sudo bash infrastructure/scripts/setup-oracle-linux.sh
```

This installs:
- Node.js 20 LTS + npm
- Git
- PM2 (global) + systemd startup persistence
- Redis (for BullMQ background jobs)
- Nginx + Certbot (Let's Encrypt)
- Firewalld rules for HTTP (`80`) and HTTPS (`443`)

## 3. Application Setup

```bash
sudo mkdir -p /var/www/healthmate-ai /var/log/healthmate
sudo chown -R opc:opc /var/www/healthmate-ai /var/log/healthmate
git clone <your-repo-url> /var/www/healthmate-ai
cd /var/www/healthmate-ai
```

Configure environment files (never commit `.env`):
- `/var/www/healthmate-ai/healthmate-backend/.env` (based on [.env.example](../.env.example))
- `/var/www/healthmate-ai/healthmate-frontend/.env.local` (`NEXT_PUBLIC_API_URL=https://healthmate.example.com/api/v1`)

## 4. Build, Index Setup & PM2 Launch

```bash
cd /var/www/healthmate-ai/healthmate-shared && npm ci && npm run build
cd /var/www/healthmate-ai/healthmate-backend && npm ci && npm run build
npx ts-node scripts/ensure-indexes.ts
cd /var/www/healthmate-ai/healthmate-frontend && npm ci && npm run build

pm2 start /var/www/healthmate-ai/infrastructure/deployment/ecosystem.config.js
pm2 save
pm2 startup
```

## 5. Nginx Reverse Proxy & Let's Encrypt HTTPS

```bash
sudo cp /var/www/healthmate-ai/infrastructure/nginx/healthmate.conf /etc/nginx/conf.d/healthmate.conf
# Update server_name in /etc/nginx/conf.d/healthmate.conf
sudo nginx -t
sudo systemctl enable --now nginx
sudo certbot --nginx -d healthmate.example.com
```

## 6. Automated Deployment (GitHub Actions)

Configure repository secrets `OCI_HOST`, `OCI_USER`, and `OCI_SSH_KEY`. Pushes to `main` trigger [.github/workflows/deploy.yml](../.github/workflows/deploy.yml), which runs [deploy-oracle-linux.sh](../infrastructure/scripts/deploy-oracle-linux.sh).

## 7. Verification

```bash
curl -fsS https://healthmate.example.com/api/v1/health
pm2 status
pm2 logs --lines 50
```
