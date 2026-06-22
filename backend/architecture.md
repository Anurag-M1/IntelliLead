# Technical Architecture Documentation - WhatsApp AI Assistant

This document outlines the system architecture, data models, processing pipelines, and sequence flows for the production-ready WhatsApp AI Company Assistant.

---

## 1. System Architecture

The assistant is built as a highly decoupled, modular FastAPI application integrating with PostgreSQL for relational storage, Qdrant for semantic vector retrieval, and Redis for rate-limiting and conversation caching.

```mermaid
graph TD
    subgraph Client Tier
        WA[WhatsApp Customer Client]
    end

    subgraph Messaging Gateway
        EVO[Evolution API Service]
    end

    subgraph Application Tier (FastAPI Backend)
        WH[Webhook Endpoint]
        FLOW[ConversationFlow Workflow]
        MEM[Conversation Memory]
        INT[Intent Classifier]
        GD[Guardrail Safety Filter]
        RAG[RAG Retrieval Engine]
        LLM[Dynamic LLM Provider Client]
    end

    subgraph Database & Storage Tier
        DB[(PostgreSQL Database)]
        QD[(Qdrant Vector Database)]
        SMTP[SMTP Email Server]
        N8N[N8N Workflow Webhook]
    end

    WA -->|User Message / Status| EVO
    EVO -->|POST /webhooks/evolution| WH
    WH --> FLOW
    FLOW -->|Query Last 10 Messages| MEM
    FLOW --> INT
    FLOW --> GD
    FLOW --> RAG
    RAG -->|Similarity Search / Scoped JID| QD
    RAG -->|Generate Context Prompt| LLM
    FLOW -->|SQL Persistence| DB
    FLOW -->|Trigger Tickets / Bookings| N8N
    FLOW -->|Send Notification| SMTP
    FLOW -->|Outgoing Reply API| EVO
    EVO -->|Deliver Message| WA
```

---

## 2. Dynamic Processing Webhook Sequence Flow

The diagram below represents the end-to-end lifecycle of an incoming WhatsApp message:

```mermaid
sequenceflow
    actor Customer as WA Customer
    participant Evo as Evolution API
    participant FastAPI as FastAPI Webhook
    participant Flow as ConversationFlow
    participant DB as PostgreSQL
    participant RAG as RAGEngine
    participant Qdrant as Qdrant Vector DB
    participant AI as AI Provider (OpenAI/Claude/Gemini/Grok)

    Customer ->> Evo: Sends text / voice note / image / document
    Evo ->> FastAPI: POST /webhooks/evolution (Message payload)
    FastAPI ->> Flow: Hand-off message arguments
    
    activate Flow
    Flow ->> DB: Fetch / Create Customer & Conversation
    Flow ->> DB: Save incoming Message log
    
    alt media_type == "audio"
        Flow ->> AI: speech_to_text (Transcribe transcription bytes)
        AI -->> Flow: Returns text transcription
    else media_type == "image"
        Flow ->> AI: vision (OCR & visual context extraction)
        AI -->> Flow: Returns image description text
    else media_type == "document"
        Flow ->> DB: Parse, chunk, and register custom Document record
        Flow ->> Qdrant: Index custom chunks with conversation_id payload
    end

    Flow ->> DB: Load last 10 messages of Conversation JID (Memory)
    Flow ->> RAG: query (user_query, db, conversation_id, chat_history)
    
    activate RAG
    RAG ->> AI: Classify intent and get confidence score
    AI -->> RAG: Returns JSON {"intent": "FAQ", "confidence": 0.95}
    RAG ->> Qdrant: Semantic similarity search (filtered by conversation_id)
    Qdrant -->> RAG: Returns top hits and similarity scores
    
    alt similarity_score < 0.75 or intent in ["Human Support", "Complaint"]
        RAG -->> Flow: Status "rejected_confidence" (Trigger handoff machine)
    else similarity_score >= 0.75
        RAG ->> AI: Generate response (using Context + System Prompt + History)
        AI -->> RAG: Returns answer + JSON confidence block
        RAG -->> Flow: Status "answered" (Return clean reply text)
    end
    deactivate RAG

    Flow ->> Evo: Outgoing message POST (send_message / mark_read / typing)
    Flow ->> DB: Save Bot response message log
    Flow ->> DB: Log AI action in Audit Logs
    deactivate Flow
    
    Evo ->> Customer: Outgoing WhatsApp message delivered
```

---

## 3. Data Boundary Isolation & Anti-Leakage Controls

To ensure strict compliance with corporate safety rules and prevent customer data leakage, all customer-uploaded documents are dynamically isolated:

1. **Document Registration**: Custom uploads are written to a temporary storage space, parsed, chunked, and saved in PostgreSQL under `documents` labeled as `CustomerUpload` for audit purposes.
2. **Qdrant Scoped Indexing**: Document chunks are vectorized and indexed in Qdrant with specific payload keys:
   ```json
   {
       "document_id": "cust_doc_123",
       "conversation_id": "c1",
       "is_user_uploaded": true,
       "text": "..."
   }
   ```
3. **Strict Query Boundary**: During search, the vector database enforces a logic condition that only allows reading chunks where `is_user_uploaded == false` (standard corporate documents) OR where `is_user_uploaded == true AND conversation_id == CURRENT_CONVERSATION_ID`. This mathematically isolates customer data from any cross-user leakage.

---

## 4. Human Handoff State Machine

When a handoff is initiated (either via low confidence retrieval score `< 0.75` or explicit intent like "speak to a manager"), the system pauses LLM processing and triggers a state machine:

```mermaid
stateDiagram-v2
    [*] --> open : Default Active Bot
    open --> pending : Similarity < 0.75 / Handoff request
    state pending {
        [*] --> collecting_reason : Prompt user for reason
        collecting_reason --> collecting_date : Receive reason
        collecting_date --> collecting_time : Receive date (or skip)
        collecting_time --> escalated : Receive time (booking finalized)
    }
    escalated --> resolved : Support agent resolve ticket
    resolved --> open : Re-enable Bot responses
```

- **collecting_reason**: Prompt user for details of the escalation.
- **collecting_date**: Prompt user for preferred date (supports `skip`).
- **collecting_time**: Prompt user for preferred time.
- **Finalization**:
  1. Creates a **Support Ticket** (Status: Open, Priority: High) and **Appointment** (if scheduled).
  2. Sends **SMTP Email notifications** to the support staff.
  3. Fires an HTTP POST request trigger to **n8n** for external flows.
  4. Updates conversation status to `escalated` which **pauses all subsequent AI auto-responses** for that chat until resolved by an agent.
