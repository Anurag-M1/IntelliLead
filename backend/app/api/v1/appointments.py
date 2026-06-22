from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.appointment import Appointment
from app.models.user import User
from app.models.log import AuditLog
from app.schemas.appointment import AppointmentResponse, AppointmentCreate, AppointmentUpdate
from app.auth.dependencies import get_agent, get_current_user
from app.services.email import EmailService
from app.workflows.conversation_flow import ConversationFlow

router = APIRouter()

@router.get("/")
def list_appointments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    List appointments. (Agent, Admin, or Super Admin access required)
    """
    appointments = db.query(Appointment).offset(skip).limit(limit).all()
    return [appt.to_dict() for appt in appointments]

@router.post("/", response_model=AppointmentResponse)
def create_appointment(
    appt_in: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Create a new appointment.
    """
    customer = db.query(User).filter(User.id == appt_in.customer_id).first()
    if not customer:
        raise HTTPException(status_code=400, detail="Customer not found.")

    db_appt = Appointment(
        title=appt_in.title,
        customer_id=appt_in.customer_id,
        date=appt_in.date,
        time=appt_in.time,
        duration=appt_in.duration,
        status="scheduled",
        type=appt_in.type,
        location=appt_in.location,
        notes=appt_in.notes
    )
    db.add(db_appt)
    db.commit()
    db.refresh(db_appt)

    # Notify team
    EmailService.send_appointment_notification(db_appt.id, db_appt.title, db_appt.date, db_appt.time, customer.name)
    ConversationFlow.trigger_n8n(appointment=db_appt)

    # Audit Log
    audit = AuditLog(
        user=current_user.name,
        action="Booked Appointment",
        resource=db_appt.id,
        details=f"Date: {db_appt.date}, Time: {db_appt.time}, Customer: {customer.name}",
        category="user"
    )
    db.add(audit)
    db.commit()

    return db_appt

@router.get("/{appointment_id}")
def get_appointment(
    appointment_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Get details of a specific appointment.
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appt.to_dict()

@router.put("/{appointment_id}")
def update_appointment(
    appointment_id: str,
    appt_in: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Update appointment details or status.
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_data = appt_in.model_dump(exclude_unset=True)
    
    if "officer_id" in update_data and update_data["officer_id"]:
        officer = db.query(User).filter(User.id == update_data["officer_id"], User.role.in_(["agent", "support_agent", "admin", "super_admin"])).first()
        if not officer:
            raise HTTPException(status_code=400, detail="Invalid officer.")
        appt.officer_id = officer.id

    for field, value in update_data.items():
        if field != "officer_id":
            setattr(appt, field, value)

    db.commit()
    db.refresh(appt)

    # Trigger n8n on updates
    ConversationFlow.trigger_n8n(appointment=appt)

    # Log action
    audit = AuditLog(
        user=current_user.name,
        action="Updated Appointment",
        resource=appt.id,
        details=f"Status: {appt.status}, Officer: {appt.officer.name if appt.officer else 'None'}",
        category="user"
    )
    db.add(audit)
    db.commit()

    return appt.to_dict()
