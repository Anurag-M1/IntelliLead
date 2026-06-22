from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.ticket import Ticket
from app.models.user import User
from app.models.log import AuditLog
from app.schemas.ticket import TicketResponse, TicketCreate, TicketUpdate
from app.auth.dependencies import get_agent, get_current_user
from app.services.email import EmailService
from app.workflows.conversation_flow import ConversationFlow

router = APIRouter()

@router.get("/")
def list_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    List support tickets. (Agent, Admin, or Super Admin access required)
    """
    tickets = db.query(Ticket).order_by(Ticket.created_at.desc()).offset(skip).limit(limit).all()
    return [ticket.to_dict() for ticket in tickets]

@router.post("/", response_model=TicketResponse)
def create_ticket(
    ticket_in: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Create a new support ticket.
    """
    customer = db.query(User).filter(User.id == ticket_in.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Customer not found."
        )

    db_ticket = Ticket(
        title=ticket_in.title,
        description=ticket_in.description,
        customer_id=ticket_in.customer_id,
        status="open",
        priority=ticket_in.priority,
        category=ticket_in.category,
        tags=ticket_in.tags or []
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)

    # Notify team
    EmailService.send_ticket_notification(db_ticket.id, db_ticket.title, customer.name)
    ConversationFlow.trigger_n8n(ticket=db_ticket)

    # Audit Log
    audit = AuditLog(
        user=current_user.name,
        action="Created Ticket",
        resource=db_ticket.id,
        details=f"Title: {db_ticket.title}, Customer: {customer.name}",
        category="user"
    )
    db.add(audit)
    db.commit()

    return db_ticket

@router.get("/{ticket_id}")
def get_ticket(
    ticket_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Get detailed information about a specific ticket.
    """
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket.to_dict()

@router.put("/{ticket_id}")
def update_ticket(
    ticket_id: str,
    ticket_in: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Update a ticket's status, priority, category, tags, or assign an agent.
    """
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    update_data = ticket_in.model_dump(exclude_unset=True)
    
    if "assignee_id" in update_data and update_data["assignee_id"]:
        agent = db.query(User).filter(User.id == update_data["assignee_id"], User.role.in_(["support_agent", "admin", "super_admin"])).first()
        if not agent:
            raise HTTPException(status_code=400, detail="Invalid assignee agent.")
        ticket.assignee_id = agent.id
        
        # Email notifier for assignment
        if agent.email:
            EmailService.send_ticket_notification(ticket.id, ticket.title, ticket.customer.name, assignee_email=agent.email)

    for field, value in update_data.items():
        if field != "assignee_id":
            setattr(ticket, field, value)

    ticket.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(ticket)

    # Trigger n8n on updates
    ConversationFlow.trigger_n8n(ticket=ticket)

    # Log action
    audit = AuditLog(
        user=current_user.name,
        action="Updated Ticket",
        resource=ticket.id,
        details=f"Status: {ticket.status}, Assignee: {ticket.assignee.name if ticket.assignee else 'None'}",
        category="admin" if current_user.role in ["admin", "super_admin"] else "user"
    )
    db.add(audit)
    db.commit()

    return ticket.to_dict()
