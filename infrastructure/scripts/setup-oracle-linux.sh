#!/usr/bin/env bash
set -euo pipefail

# HealthMate AI — One-Time Oracle Linux 8/9 Bootstrap (No Docker)
echo "==> Installing Node.js 20 LTS, Git, Nginx, Redis, and Certbot..."
sudo dnf module enable -y nodejs:20 || true
sudo dnf install -y nodejs git nginx redis certbot python3-certbot-nginx

echo "==> Installing PM2 globally..."
sudo npm install -g pm2

echo "==> Enabling Redis and Nginx..."
sudo systemctl enable --now redis
sudo systemctl enable --now nginx

echo "==> Opening HTTP/HTTPS firewall ports..."
if command -v firewall-cmd >/dev/null 2>&1; then
  sudo firewall-cmd --permanent --add-service=http
  sudo firewall-cmd --permanent --add-service=https
  sudo firewall-cmd --reload
fi

echo "==> Creating application and log directories..."
sudo mkdir -p /var/www/healthmate-ai /var/log/healthmate

echo "==> Oracle Linux setup complete."
