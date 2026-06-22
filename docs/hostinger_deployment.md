# Hostinger VPS Deployment Guide

This guide describes how to set up and deploy the MAG AI WhatsApp Assistant platform on a Hostinger VPS running Ubuntu 22.04 LTS.

## 1. Domain & DNS Configuration

Before setting up the VPS, point your domain and subdomains to the Hostinger VPS IP address in your DNS Registrar (e.g. Hostinger DNS Manager, Cloudflare, etc.).

Add the following **A Records**:

| Type | Name | Content / Target | TTL |
| :--- | :--- | :--- | :--- |
| A | `app` | `YOUR_VPS_PUBLIC_IP` | 3600 (or Auto) |
| A | `api` | `YOUR_VPS_PUBLIC_IP` | 3600 (or Auto) |
| A | `n8n` | `YOUR_VPS_PUBLIC_IP` | 3600 (or Auto) |

---

## 2. Server Installation & Prerequisites

SSH into your Hostinger VPS as `root`:
```bash
ssh root@YOUR_VPS_PUBLIC_IP
```

### Update the System
```bash
sudo apt update && sudo apt upgrade -y
```

### Install Docker & Docker Compose
```bash
# Add Docker's official GPG key:
sudo apt-get update
sudo apt-get install ca-certificates curl gnupg -y
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Add the repository to Apt sources:
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENDE") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
  
# (Fall back to standard apt-get if codename is unlisted, e.g. Ubuntu Jammy)
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin -y
```

Verify installation:
```bash
docker --version
docker compose version
```

---

## 3. Firewall Configuration (UFW)

To secure the host system, enable the Uncomplicated Firewall (UFW) and only allow traffic on HTTP (80), HTTPS (443), and SSH (22):

```bash
# Set defaults
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow standard services
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'

# Enable firewall
sudo ufw enable
```

Check firewall status:
```bash
sudo ufw status verbose
```

---

## 4. Let's Encrypt SSL Certificates

Nginx expects Let's Encrypt certificates at `/etc/nginx/ssl/live/`. We can use certbot on the host to generate certificates, and mount the live directory into the container.

### Install Certbot
```bash
sudo apt install certbot -y
```

### Request Certificates
Request a combined certificate or separate certificates for each subdomain. Make sure port 80 is not occupied (stop any running nginx first).

```bash
# Stop any local listener on port 80
docker compose down || true

# Request certificates for the three subdomains
sudo certbot certonly --standalone -d app.yourdomain.com -d api.yourdomain.com -d n8n.yourdomain.com --agree-tos --email admin@yourdomain.com --non-interactive
```

### Symlink/Copy for Docker Volumes
By default, Certbot saves certificates under `/etc/letsencrypt/`.
Verify that your `docker-compose.yml` mounts `ssl_certs_prod` volume correctly, or update Nginx paths to point to the host `/etc/letsencrypt` folder:

In `docker-compose.yml`, mount:
```yaml
  nginx:
    ...
    volumes:
      - /etc/letsencrypt:/etc/nginx/ssl:ro
```
*(Update Nginx config paths accordingly, e.g., `/etc/nginx/ssl/live/app.domain.com/fullchain.pem`)*

---

## 5. Automated Backups Scheduler (Cron Job)

Schedule the backup script `backup.sh` to run every night at 2:00 AM.

### Step 1: Make Script Executable
```bash
chmod +x /opt/mag_ai/scripts/backups/backup.sh
chmod +x /opt/mag_ai/scripts/backups/restore.sh
```

### Step 2: Add Crontab Entry
Open crontab:
```bash
sudo crontab -e
```

Add the following line at the bottom:
```cron
0 2 * * * /opt/mag_ai/scripts/backups/backup.sh >> /var/log/mag_ai_backup.log 2>&1
```

This runs the script every day at 2:00 AM, logging the output to `/var/log/mag_ai_backup.log`.
To configure backup retention and paths, check [backup.sh](file:///opt/mag_ai/scripts/backups/backup.sh).
