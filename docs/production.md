# Production Deployment Guide

This guide details the production deployment architecture, configuration parameters, and daily operations for the MAG AI WhatsApp Assistant platform.

## Architecture Overview

The system is deployed using Docker Compose for complete service encapsulation. Nginx acts as the single entrypoint reverse proxy, distributing traffic to subdomains and securing it via SSL/TLS.

```mermaid
graph TD
    User([User WhatsApp Client]) -->|Webhooks / Messages| Nginx{Nginx Reverse Proxy}
    Nginx -->|app.domain.com| Frontend[Next.js App]
    Nginx -->|api.domain.com| Backend[FastAPI App]
    Nginx -->|n8n.domain.com| n8n[n8n Automation]
    
    Backend -->|Cache / Queues| Redis[(Redis Cache)]
    Backend -->|Relational Data| Postgres[(PostgreSQL DB)]
    Backend -->|Embeddings / Vectors| Qdrant[(Qdrant Vector DB)]
    
    n8n -->|Database Queries| Postgres
    n8n -->|RAG Processing| Backend
```

---

## Production Services and Ports

| Service Name | Internal Port | Exposed Port (Host) | Volume Mapping |
| :--- | :--- | :--- | :--- |
| **Nginx** | `80`, `443` | `80`, `443` | `ssl_certs_prod` |
| **Frontend** | `3000` | Expose only | None (Node bundle) |
| **Backend** | `8000` | Expose only | `document_storage_prod` |
| **PostgreSQL** | `5432` | `5432` (Optional) | `postgres_data_prod` |
| **Redis** | `6379` | `6379` (Optional) | `redis_data_prod` |
| **Qdrant** | `6333` | `6333` (Optional) | `qdrant_data_prod` |
| **n8n** | `5678` | Expose only | `n8n_data_prod` |
| **Prometheus** | `9090` | `9090` | `prometheus_data_prod` |
| **Grafana** | `3000` | `3001` | `grafana_data_prod` |

---

## Environment Variables Configuration

Create a production `.env` file at the project root based on the specifications below:

### Global & Database Variables
```bash
POSTGRES_DB=app_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=secure_production_postgres_password_here
```

### Backend (FastAPI) Configuration
```bash
ENV=production
DATABASE_URL=postgresql+pg8000://postgres:secure_production_postgres_password_here@db:5432/app_db
REDIS_URL=redis://redis:6379/0
QDRANT_URL=http://qdrant:6333
WHATSAPP_PROVIDER=evolution  # or 'meta'
EVOLUTION_API_URL=https://evolution-api-instance.com
EVOLUTION_API_KEY=your_evolution_api_key
OPENAI_API_KEY=your_openai_api_key
```

### Frontend (Next.js) Configuration
```bash
DATABASE_URL=postgresql://postgres:secure_production_postgres_password_here@db:5432/app_db
NEXTAUTH_SECRET=your_nextauth_jwt_signing_secret_key
NEXTAUTH_URL=https://app.domain.com
```

### n8n Configuration
```bash
N8N_HOST=n8n.domain.com
N8N_PORT=5678
N8N_PROTOCOL=https
WEBHOOK_URL=https://n8n.domain.com/
```

---

## Operational Commands

### Starting the Stack
To launch all services in detached production mode:
```bash
docker compose up -d
```

### Stopping the Stack
```bash
docker compose down
```

### Reviewing Service Logs
```bash
# View backend logs in real-time
docker compose logs -f backend

# View Nginx error logs
docker compose logs -f nginx
```

### Running Migrations Manually
```bash
# Apply database updates via Alembic
docker exec -it whatsapp_assistant_backend_prod alembic upgrade head
```

---

## Scale Optimization

1. **PostgreSQL Tuning**: Update `postgresql.conf` resource limits (e.g. `shared_buffers = 2GB`, `effective_cache_size = 6GB`) based on Hostinger VPS specifications.
2. **Qdrant Indexing**: Enable payload indexes on search attributes like `phone_num` to optimize metadata filtering in RAG search queries.
3. **Nginx Worker Limits**: Ensure `worker_connections 2048;` or higher is set in production if the message throughput exceeds 100 requests per second.
