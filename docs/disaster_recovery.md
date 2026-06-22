# Disaster Recovery & Failover Guide

This guide establishes the policies, targets, and execution steps to restore operations during critical server failures or data corruption.

---

## 1. Recovery Objectives (SLA)

| Metric | Target | Description |
| :--- | :--- | :--- |
| **Recovery Point Objective (RPO)** | **24 Hours** | Maximum acceptable data loss duration. Backups run daily. |
| **Recovery Time Objective (RTO)** | **2 Hours** | Maximum timeframe to restore the platform from absolute failure to operational. |

---

## 2. Disaster Scenarios & Failover Plans

### Scenario A: Host VPS Hardware Failure (Hostinger crash)
1. **Provision New Instance**: Instantly deploy a new Ubuntu 22.04 LTS instance via the Hostinger VPS Panel.
2. **Execute Hostinger Setup**: Run the installation steps in [hostinger_deployment.md](file:///opt/mag_ai/docs/hostinger_deployment.md) to set up Docker, UFW firewall, and Certbot.
3. **Pull Backup**: Download the latest backup archive (`mag_ai_backup_*.tar.gz`) from your remote storage location (S3, Dropbox, or backup server).
4. **Deploy Application**: Clone the git repository, set up `.env` settings, and run `docker compose up -d`.
5. **Restore Data**: Run the restore script:
   ```bash
   sudo ./scripts/backups/restore.sh /path/to/mag_ai_backup_latest.tar.gz
   ```
6. **Update DNS**: If the VPS IP address changed, update DNS records inside the Hostinger DNS Panel to resolve to the new public IP.

---

## 3. Step-by-Step Recovery Execution Run

Always perform a dry-run restoration on a staging/development instance once a quarter to verify backup validity.

### Step 1: Transfer Archive
Copy the backup archive to the target recovery server:
```bash
scp mag_ai_backup_20260622_020000.tar.gz user@target-vps-ip:/tmp/
```

### Step 2: Stop Traffic (Optional)
If running a restore on an active server, put the system into maintenance mode or stop external traffic by stopping the Nginx container:
```bash
docker compose stop nginx
```

### Step 3: Run the Restore Script
Execute the script as a user with Docker permissions:
```bash
chmod +x ./scripts/backups/restore.sh
sudo ./scripts/backups/restore.sh /tmp/mag_ai_backup_20260622_020000.tar.gz
```

### Step 4: Verify Restored Integrity
1. **Verify Database**: Log into PostgreSQL and check user tables count:
   ```bash
   docker exec -it whatsapp_assistant_db_prod psql -U postgres -d app_db -c "\dt"
   ```
2. **Verify Vector DB**: Probe Qdrant collection status:
   ```bash
   curl -s http://localhost:6333/collections
   ```
3. **Verify Uploads**: Verify if local files reside in the storage directory:
   ```bash
   docker exec -it whatsapp_assistant_backend_prod ls -la /tmp/mag_ai_backend_storage
   ```

### Step 5: Start Nginx
Bring up the frontend gateway to resume traffic flow:
```bash
docker compose start nginx
```
Verify the site runs correctly using:
```bash
curl -I https://app.yourdomain.com
```
