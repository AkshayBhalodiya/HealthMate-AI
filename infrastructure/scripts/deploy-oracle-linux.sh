#!/usr/bin/env bash
set -euo pipefail

# HealthMate AI — Direct Oracle Linux Deployment Script (No Docker)
APP_DIR="/var/www/healthmate-ai"

echo "==> Updating repository..."
cd "$APP_DIR"
git pull origin main

echo "==> Building healthmate-shared..."
cd "$APP_DIR/healthmate-shared"
npm ci
npm run build

echo "==> Building healthmate-backend..."
cd "$APP_DIR/healthmate-backend"
npm ci
npm run build

echo "==> Building healthmate-frontend..."
cd "$APP_DIR/healthmate-frontend"
npm ci
npm run build

echo "==> Reloading PM2 processes..."
pm2 reload "$APP_DIR/infrastructure/deployment/ecosystem.config.js" --update-env
pm2 save

echo "==> Deployment complete."
