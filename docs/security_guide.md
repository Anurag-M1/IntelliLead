# Security Hardening & Policies Guide

This document describes the security protocols, configuration details, and system hardening policies required for production deployment of the MAG AI Platform.

---

## 1. System Hardening (VPS Host)

### SSH Configuration (`/etc/ssh/sshd_config`)
Ensure the following security directives are enforced on the VPS host:
1. **Disable Password Authentication**: Only allow SSH key-based login.
   ```text
   PasswordAuthentication no
   PubkeyAuthentication yes
   ```
2. **Disable Root Login**: Create a sudo user and disable root SSH entry.
   ```text
   PermitRootLogin no
   ```
3. **Change Default SSH Port**: (Optional) Shift the SSH port from `22` to a non-standard port (e.g. `2222`) to mitigate brute-force scanning.
   ```text
   Port 2222
   ```

After updating configuration, restart the SSH service:
```bash
sudo systemctl restart sshd
```

---

## 2. API & Network Security

### Ingress Firewalls
Ensure the host firewall blocks all ports except `80` (HTTP), `443` (HTTPS), and your custom SSH port (e.g., `22` or `2222`). Standard database ports (`5432`, `6379`, `6333`) and monitoring endpoints must NOT be exposed to the public internet.

### Nginx Rate Limiting
Nginx configures a request rate limit of 10 requests per second (`10r/s`) with a burst pool of 20 requests per client IP to prevent denial-of-service (DoS) attempts:
```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
```
For WhatsApp webhook routes (`/webhooks/evolution`), rate limits are bypassed to avoid dropping incoming messages during peak transaction windows.

### CORS & Security Headers
Nginx dynamically applies the following security headers to every response:
- **HSTS (Strict-Transport-Security)**: Forces browsers to interact only via HTTPS for 1 year (`max-age=31536000`).
- **X-Frame-Options (SAMEORIGIN)**: Prevents clickjacking attacks by blocking iframe embedding outside our domain.
- **X-Content-Type-Options (nosniff)**: Forces the browser to stick to declared MIME-types.
- **Content-Security-Policy (CSP)**: Limits script, image, and resource load origins to trusted endpoints.

---

## 3. Application & Database Security

### JWT & Authentication Rotation
- Session tokens are signed using `HS256`.
- The secret key `NEXTAUTH_SECRET` must be a high-entropy string (at least 64 random alphanumeric characters) generated using a cryptographically secure pseudo-random number generator:
  ```bash
  openssl rand -base64 48
  ```
- Change or rotate this key quarterly. Note: Rotating the key invalidates all active user sessions, prompting them to re-login.

### PostgreSQL Hardening
- Do not use default passwords like `postgres` in production.
- Database access is isolated within the internal Docker network. Only the `backend` and `n8n` containers can resolve the `db` host.
- The PostgreSQL service in `docker-compose.yml` should not expose port `5432` to host bindings unless required for remote migration scripts.

---

## 4. WhatsApp Webhook Security

To prevent request spoofing, configure Evolution API webhook signature validation:
1. Ensure the webhook payload headers are inspected for validation tokens.
2. In the FastAPI backend, set a `WEBHOOK_SECRET` environment variable and verify it matches the authentication headers sent by the Evolution API gateway.
