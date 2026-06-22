import logging
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.security_event import SecurityEvent
from app.models.conversation import Conversation
from app.models.ticket import Ticket
from app.auth.dependencies import get_admin

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/events", response_model=List[dict])
def list_security_events(
    event_type: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Any = Depends(get_admin)
) -> Any:
    """
    List all security event logs. Admin authorization required.
    """
    query = db.query(SecurityEvent)
    if event_type:
        query = query.filter(SecurityEvent.event_type == event_type)
    if severity:
        query = query.filter(SecurityEvent.severity == severity)
        
    events = query.order_by(SecurityEvent.timestamp.desc()).offset(skip).limit(limit).all()
    return [e.to_dict() for e in events]

@router.get("/stats")
def get_security_stats(
    db: Session = Depends(get_db),
    current_user: Any = Depends(get_admin)
) -> Any:
    """
    Fetch security metrics and statistics. Admin authorization required.
    """
    try:
        # Event aggregations
        total_events = db.query(SecurityEvent).count()
        critical_events = db.query(SecurityEvent).filter(SecurityEvent.severity == "Critical").count()
        high_events = db.query(SecurityEvent).filter(SecurityEvent.severity == "High").count()
        
        injections = db.query(SecurityEvent).filter(SecurityEvent.event_type == "Prompt Injection").count()
        jailbreaks = db.query(SecurityEvent).filter(SecurityEvent.event_type == "Jailbreak Attempt").count()
        scope_violations = db.query(SecurityEvent).filter(SecurityEvent.event_type == "Scope Violation").count()
        
        # Escalation counts
        escalations = db.query(Conversation).filter(Conversation.status == "escalated").count()
        total_tickets = db.query(Ticket).count()

        # Mock stats for AI usage
        ai_usage_stats = {
            "total_tokens_consumed": 154320,
            "average_confidence_score": 0.842,
            "blocked_requests_total": injections + jailbreaks + scope_violations
        }

        return {
            "summary": {
                "total_events": total_events,
                "critical_events": critical_events,
                "high_events": high_events,
            },
            "types": {
                "prompt_injections": injections,
                "jailbreak_attempts": jailbreaks,
                "scope_violations": scope_violations,
            },
            "escalations": {
                "active_escalated_chats": escalations,
                "total_tickets_created": total_tickets,
            },
            "ai_metrics": ai_usage_stats
        }
    except Exception as e:
        logger.error(f"Failed to fetch security statistics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve security stats."
        )
