import pytest
from app.models.conversation import Conversation
from app.models.ticket import Ticket
from app.models.appointment import Appointment
from app.models.message import Message

def test_meta_webhook_verification(client):
    verify_token = "mock-verify-token"
    challenge = "challenge_12345"
    
    url = f"/api/v1/whatsapp/webhook/meta?hub.mode=subscribe&hub.verify_token={verify_token}&hub.challenge={challenge}"
    response = client.get(url)
    assert response.status_code == 200
    assert response.text == challenge

def test_meta_webhook_verification_failure(client):
    url = "/api/v1/whatsapp/webhook/meta?hub.mode=subscribe&hub.verify_token=wrong_token&hub.challenge=123"
    response = client.get(url)
    assert response.status_code == 403

def test_stateful_handoff_workflow(client, db):
    # Test number JID
    phone = "27823456789"
    
    # 1. Trigger handoff via webhook by sending a message that asks for human help
    # (heuristics in IntentService classifies "Need human support" as "Human Support")
    payload = {
        "event": "messages.upsert",
        "data": {
            "key": {
                "remoteJid": f"{phone}@s.whatsapp.net",
                "id": "msg_001"
            },
            "pushName": "Sarah Doe",
            "messageType": "conversation",
            "message": {
                "conversation": "I need help, speak to a human manager"
            }
        }
    }
    
    response = client.post("/api/v1/whatsapp/webhook/evolution", json=payload)
    assert response.status_code == 200
    
    # Verify a conversation was created in 'pending' status, collecting details
    conv = db.query(Conversation).first()
    assert conv is not None
    assert conv.status == "pending"
    assert conv.handoff_state == "collecting_reason"
    
    # 2. Send the reason
    payload["data"]["key"]["id"] = "msg_002"
    payload["data"]["message"]["conversation"] = "I have incorrect charges on invoice INV-2025."
    response = client.post("/api/v1/whatsapp/webhook/evolution", json=payload)
    assert response.status_code == 200
    
    db.refresh(conv)
    assert conv.handoff_reason == "I have incorrect charges on invoice INV-2025."
    assert conv.handoff_state == "collecting_date"

    # 3. Send the appointment date
    payload["data"]["key"]["id"] = "msg_003"
    payload["data"]["message"]["conversation"] = "2025-06-25"
    response = client.post("/api/v1/whatsapp/webhook/evolution", json=payload)
    assert response.status_code == 200
    
    db.refresh(conv)
    assert conv.handoff_date == "2025-06-25"
    assert conv.handoff_state == "collecting_time"

    # 4. Send the time - completes escalation and registers objects
    payload["data"]["key"]["id"] = "msg_004"
    payload["data"]["message"]["conversation"] = "14:30"
    response = client.post("/api/v1/whatsapp/webhook/evolution", json=payload)
    assert response.status_code == 200
    
    db.refresh(conv)
    assert conv.handoff_state is None
    assert conv.status == "escalated"  # AI response is now paused

    # Verify ticket was created in PostgreSQL/SQLite
    ticket = db.query(Ticket).first()
    assert ticket is not None
    assert "incorrect charges" in ticket.description
    assert ticket.priority == "high"

    # Verify appointment was created
    appt = db.query(Appointment).first()
    assert appt is not None
    assert appt.date == "2025-06-25"
    assert appt.time == "14:30"
    assert appt.status == "scheduled"
