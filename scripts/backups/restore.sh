#!/usr/bin/env bash
# Production Disaster Recovery Restore Script for MAG AI Platform
# Restores PostgreSQL, Qdrant vectors, and document storage from a backup archive.

set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <path_to_backup_archive.tar.gz>"
  exit 1
fi

BACKUP_ARCHIVE="$1"

if [ ! -f "${BACKUP_ARCHIVE}" ]; then
  echo "Error: Backup file ${BACKUP_ARCHIVE} does not exist!"
  exit 1
fi

# Configuration
DB_CONTAINER="whatsapp_assistant_db_prod"
DB_NAME="app_db"
DB_USER="postgres"

QDRANT_HOST="localhost"
QDRANT_PORT="6333"

BACKEND_CONTAINER="whatsapp_assistant_backend_prod"
DOC_STORAGE_PATH="/tmp/mag_ai_backend_storage"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
TEMP_DIR="/tmp/mag_ai_restore_${TIMESTAMP}"

echo "=== Starting MAG AI Platform Restore Process ==="
echo "Backup Archive: ${BACKUP_ARCHIVE}"
echo "Temp Extract Dir: ${TEMP_DIR}"

mkdir -p "${TEMP_DIR}"
tar -xzf "${BACKUP_ARCHIVE}" -C "${TEMP_DIR}"

# Find extracted folder name
EXTRACTED_SUBDIR=$(find "${TEMP_DIR}" -mindepth 1 -maxdepth 1 -type d | head -n 1)

if [ -z "${EXTRACTED_SUBDIR}" ]; then
  echo "Error: Extracted archive structure is invalid." >&2
  exit 1
fi

# 1. Restore PostgreSQL
echo "[1/3] Restoring PostgreSQL database..."
if ! docker ps --format '{{.Names}}' | grep -q "^${DB_CONTAINER}$"; then
  echo "Error: Database container ${DB_CONTAINER} is not running!" >&2
  exit 1
fi

DB_DUMP="${EXTRACTED_SUBDIR}/db_backup.dump"
if [ -f "${DB_DUMP}" ]; then
  # Drop connection and recreate database to ensure clean slate
  docker exec "${DB_CONTAINER}" psql -U "${DB_USER}" -d postgres -c "REVOKE CONNECT ON DATABASE ${DB_NAME} FROM public;" || true
  docker exec "${DB_CONTAINER}" psql -U "${DB_USER}" -d postgres -c "SELECT pg_terminate_backend(pg_stat_activity.pid) FROM pg_stat_activity WHERE pg_stat_activity.datname = '${DB_NAME}' AND pid <> pg_backend_pid();" || true
  docker exec "${DB_CONTAINER}" psql -U "${DB_USER}" -d postgres -c "DROP DATABASE IF EXISTS ${DB_NAME};"
  docker exec "${DB_CONTAINER}" psql -U "${DB_USER}" -d postgres -c "CREATE DATABASE ${DB_NAME};"
  
  # Restore dump
  docker exec -i "${DB_CONTAINER}" pg_restore -U "${DB_USER}" -d "${DB_NAME}" -v < "${DB_DUMP}"
  echo "PostgreSQL database successfully restored."
else
  echo "Warning: No PostgreSQL dump found in backup."
fi

# 2. Restore Qdrant Vector Snapshots
echo "[2/3] Restoring Qdrant collections..."
QDRANT_SNAPS_DIR="${EXTRACTED_SUBDIR}/qdrant_snapshots"
if [ -d "${QDRANT_SNAPS_DIR}" ]; then
  for snap_path in "${QDRANT_SNAPS_DIR}"/*; do
    if [ -f "${snap_path}" ]; then
      filename=$(basename "${snap_path}")
      collection_name=$(echo "${filename}" | cut -d'_' -f1)
      
      echo "Recreating and restoring Qdrant collection: ${collection_name} from snapshot ${filename}"
      
      # Re-create/recover collection via snapshot recovery endpoint
      # First ensure the collection endpoint exists (or clean delete it if it does)
      curl -s -X DELETE "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${collection_name}" > /dev/null || true
      
      # Restore from snapshot upload
      curl -s -X POST "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${collection_name}/snapshots/upload" \
           -H "Content-Type: multipart/form-data" \
           -F "snapshot=@${snap_path}"
           
      echo "Recovering collection metadata..."
      # Retrieve snapshot list to get the filename of uploaded snapshot
      snaps_list=$(curl -s "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${collection_name}/snapshots")
      uploaded_snap=$(echo "$snaps_list" | grep -o '"name":"[^"]*' | cut -d'"' -f4 | head -n 1 || true)
      
      if [ -n "$uploaded_snap" ]; then
        curl -s -X POST "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${collection_name}/snapshots/${uploaded_snap}/recover"
        # Cleanup uploaded snapshot on server
        curl -s -X DELETE "http://${QDRANT_HOST}:${QDRANT_PORT}/collections/${collection_name}/snapshots/${uploaded_snap}" > /dev/null
      fi
    fi
  done
  echo "Qdrant vectors successfully restored."
else
  echo "Warning: No Qdrant snapshots directory found in backup."
fi

# 3. Restore Local Document Storage Volume
echo "[3/3] Restoring document storage volumes..."
DOC_BACKUP="${EXTRACTED_SUBDIR}/documents.tar.gz"
if [ -f "${DOC_BACKUP}" ] && docker ps --format '{{.Names}}' | grep -q "^${BACKEND_CONTAINER}$"; then
  # Upload and extract inside backend container
  docker exec -i "${BACKEND_CONTAINER}" tar -xzf - -C / < "${DOC_BACKUP}"
  echo "Document storage files successfully restored."
else
  echo "Warning: Document storage backup missing or Backend container not running."
fi

# Clean up temp extraction files
rm -rf "${TEMP_DIR}"

echo "=== Restore Process Completed Successfully ==="
