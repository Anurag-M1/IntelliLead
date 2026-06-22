#!/usr/bin/env bash
# Production Backup Script for MAG AI Platform
# Performs hot backups of PostgreSQL, Qdrant vectors, and backend storage.
# Enforces a 7-day retention policy.

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/mag_ai}"
RETENTION_DAYS=7
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
TEMP_DIR="/tmp/mag_ai_backup_${TIMESTAMP}"

# Configuration
DB_CONTAINER="whatsapp_assistant_db_prod"
DB_NAME="app_db"
DB_USER="postgres"

QDRANT_HOST="localhost"
QDRANT_PORT="6333"

BACKEND_CONTAINER="whatsapp_assistant_backend_prod"
DOC_STORAGE_PATH="/tmp/mag_ai_backend_storage"

echo "=== Starting MAG AI Platform Backup ==="
echo "Timestamp: ${TIMESTAMP}"
echo "Backup Directory: ${BACKUP_DIR}"

# 1. Ensure backup directory exists
mkdir -p "${BACKUP_DIR}"
mkdir -p "${TEMP_DIR}"

# 2. Backup PostgreSQL
echo "[1/4] Backing up PostgreSQL..."
if ! docker ps --format '{{.Names}}' | grep -q "^${DB_CONTAINER}$"; then
  echo "Error: Database container ${DB_CONTAINER} is not running!" >&2
  exit 1
fi
docker exec "${DB_CONTAINER}" pg_dump -U "${DB_USER}" -d "${DB_NAME}" -F c -b -v > "${TEMP_DIR}/db_backup.dump"
echo "PostgreSQL backup completed."

# 3. Backup Qdrant Vectors
echo "[2/4] Backing up Qdrant snapshot..."
# Trigger Qdrant snapshot (creating a system-wide or collection-specific snapshot)
# We fetch all collections first, then snapshot each
collections=$(curl -s "http://${QDRANT_HOST}:${QDRANT_PORT}/collections" | grep -o '"name":"[^"]*' | cut -d'"' -f4 || true)

mkdir -p "${TEMP_DIR}/qdrant_snapshots"
if [ -n "$collections" ]; then
  for col in $collections; do
    echo "Creating snapshot for collection: ${col}"
    snap_resp=$(curl -s -X POST "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${col}/snapshots")
    snap_name=$(echo "$snap_resp" | grep -o '"name":"[^"]*' | cut -d'"' -f4 || true)
    if [ -n "$snap_name" ]; then
      # Download snapshot
      curl -s -o "${TEMP_DIR}/qdrant_snapshots/${col}_${snap_name}" "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${col}/snapshots/${snap_name}"
      # Clean up snapshot on server to save space
      curl -s -X DELETE "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${col}/snapshots/${snap_name}" > /dev/null
    fi
  done
else
  echo "No Qdrant collections found to back up."
fi

# 4. Backup Documents
echo "[3/4] Backing up document storage volume..."
if docker ps --format '{{.Names}}' | grep -q "^${BACKEND_CONTAINER}$"; then
  docker exec "${BACKEND_CONTAINER}" tar -czf - "${DOC_STORAGE_PATH}" > "${TEMP_DIR}/documents.tar.gz" || echo "Warning: Document storage folder empty or copy failed."
else
  echo "Warning: Backend container is not running, skipping document storage backup."
fi

# 5. Compress and package backup
echo "[4/4] Packing backup archive..."
FINAL_ARCHIVE="${BACKUP_DIR}/mag_ai_backup_${TIMESTAMP}.tar.gz"
tar -czf "${FINAL_ARCHIVE}" -C "/tmp" "mag_ai_backup_${TIMESTAMP}"

# Clean up temp files
rm -rf "${TEMP_DIR}"

echo "Backup written successfully: ${FINAL_ARCHIVE}"

# 6. Apply Retention Policy
echo "Applying retention policy (deleting backups older than ${RETENTION_DAYS} days)..."
find "${BACKUP_DIR}" -name "mag_ai_backup_*.tar.gz" -type f -mtime +"${RETENTION_DAYS}" -exec rm -f {} \; -verbose

echo "=== Backup Process Completed Successfully ==="
