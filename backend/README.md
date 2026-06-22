# AI-Powered WhatsApp Company Assistant Backend

A production-ready, modular, and secure FastAPI backend for an AI-powered WhatsApp Company Assistant. The system handles intent classification, guardrails, confidence threshold RAG retrieval, multi-format knowledge indexing, stateful human handoffs, automated ticket creation, appointment scheduling, and multi-provider AI/WhatsApp abstractions.

---

## Technical Stack
- **Language**: Python 3.12 / 3.14
- **Web Framework**: FastAPI
- **ORM / Migrations**: SQLAlchemy & Alembic
- **Primary Database**: PostgreSQL (using pg8000 pure-Python driver)
- **Vector Database**: Qdrant (local HTTP client)
- **Cache / Session Store**: Redis
- **Containerization**: Docker & Docker Compose
- **Testing**: Pytest with in-memory/file-based SQLite configurations

---

## Repository Structure
```
backend/
├── app/
│   ├── api/                  # FastAPI routers and route handlers
│   │   ├── router.py         # Main router aggregator
│   │   └── v1/               # Version 1 endpoints (auth, tickets, docs, webhooks)
│   ├── auth/                 # JWT token generation, password hashing & RBAC dependencies
│   ├── config/               # Settings loading (settings.py, dynamic settings_manager.py)
│   ├── database/             # SQLAlchemy engine init, sessionmaker, and mock data seed script
│   ├── embeddings/           # Text embedding generator with OpenAI/Gemini support
│   ├── models/               # SQLAlchemy ORM declarations (users, messages, tickets, etc.)
│   ├── rag/                  # RAG execution pipeline, Qdrant client helper, and file parsers
│   ├── schemas/              # Input/Output Pydantic data serialization schemas
│   ├── services/             # Core business services (Intent classifier, Guardrails, SMTP Email)
│   └── workflows/            # ConversationFlow stateful webhook processor
├── alembic/                  # Database migration configuration script
├── tests/                    # Pytest test suite (auth, documents, RAG, webhooks)
├── Dockerfile                # Docker image builder
├── docker-compose.yml        # Multi-container service configuration (Postgres, Redis, Qdrant)
├── requirements.txt          # Python dependencies manifest
├── .env                      # Local environment configuration file
└── README.md                 # Project instruction manual (this file)
```

---

## Getting Started

### 1. Prerequisite Infrastructure
We configure all database, vector, and cache services in `docker-compose.yml`. You can spin them up locally via:
```bash
docker compose up -d
```
This runs:
- **PostgreSQL** on port `5432` (`app_db` database)
- **Qdrant** vector store on port `6333`
- **Redis** session cache on port `6379`
- **FastAPI backend** on port `8000` (auto-binds database dependencies)

### 2. Local Python Development Setup
Create a virtual environment and install the required dependencies:
```bash
# Create virtualenv
python3 -m venv venv

# Activate virtualenv (macOS/Linux)
source venv/bin/activate

# Install requirements (use the PyO3 compatibility flag if on Python 3.14+)
PYO3_USE_ABI3_FORWARD_COMPATIBILITY=1 pip install -r requirements.txt
```

### 3. Database Seeding
To seed the database with mock records matching the Next.js frontend interfaces (default users, tickets, appointments, chats, audit logs) and register a default superadmin account:
```bash
# Run database seeder
PYTHONPATH=. python app/database/seed.py
```
**Default Admin Credentials:**
- **Email**: `admin@company.com`
- **Password**: `SuperSecureAdminPassword123!`

### 4. Running the Development Server
Start the Uvicorn development server:
```bash
PYTHONPATH=. uvicorn app.main:app --reload --port 8000
```
Interactive Swagger API documentation is available at `http://localhost:8000/docs`.

---

## Core System Architecture

### 1. RAG Workflow Pipeline
Whenever a WhatsApp query is received:
1. **Intent Classification**: Classifies query into categories like `FAQ`, `Pricing Question`, `Appointment Booking`, or `Complaint`.
2. **Guardrails Check**: Scans for prompt injections, competitor comparisons, politics, religion, or general knowledge trivia. Unsafe queries are rejected with: *"I can only assist with company-related information."*
3. **Qdrant Retrieval**: Generates query embeddings and searches context chunks in Qdrant.
4. **Confidence Thresholding**: Checks similarity scores. If the maximum score is `< 0.75` (configurable), the AI avoids hallucinations and offers a human handoff.
5. **LLM Generation**: Generates the final answer using retrieved context and the centralized system prompt.

### 2. Stateful Human Handoff State Machine
If a customer triggers human assistance (manually or via low similarity score), the AI enters a state machine that collects details step-by-step:
- **State `collecting_reason`**: Prompt user for details of the escalation.
- **State `collecting_date`**: Prompt user for preferred date (supports `skip`).
- **State `collecting_time`**: Prompt user for preferred time.

On completion:
1. Generates a **Ticket** (Status: Open, Priority: High) and **Appointment** (if scheduled).
2. Deploys **SMTP Email notifications** to the support staff.
3. Fires an HTTP POST request trigger to **n8n**.
4. Updates conversation status to `escalated` which **pauses all subsequent AI auto-responses** for that chat until resolved by an agent.

### 3. Provider Abstractions
- **AI Providers**: Switch between `OpenAIProvider`, `GeminiProvider`, `GrokProvider`, and `AnthropicProvider` using the `ACTIVE_AI_PROVIDER` environment variable. All interfaces inherit from a common base class offering `generate`, `stream`, `vision`, and `speech_to_text`.
- **WhatsApp Providers**: Swappable between `EvolutionProvider` (Evolution API) and `MetaProvider` (Official Meta Business API) using `ACTIVE_WHATSAPP_PROVIDER`.

---

## Running the Test Suite
The tests run completely offline and use a file-based temporary SQLite database to share sessions across threads:
```bash
PYTHONPATH=. pytest
```
The test suite validates:
- **Authentication routes** (Registrations, Token Logins, Refresh tokens)
- **Document systems** (Uploading files, parsing PDFs/TXTs, indexing chunks, deletions)
- **RAG & Guardrail services** (Classification heuristics, Safety filters, low-confidence fallbacks)
- **WhatsApp webhook state machines** (Meta verification challenge, payload parsing, human handoff step collections)
