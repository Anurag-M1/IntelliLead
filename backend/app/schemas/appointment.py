from typing import Optional
from pydantic import BaseModel
from app.schemas.user import UserResponse

class AppointmentBase(BaseModel):
    title: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    duration: int = 30  # in minutes
    status: str = "scheduled"  # scheduled, approved, rejected, completed, cancelled
    type: str = "Virtual"  # Virtual, In-Person, On-Site
    location: Optional[str] = None
    notes: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    customer_id: str

class AppointmentUpdate(BaseModel):
    title: Optional[str] = None
    officer_id: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    duration: Optional[int] = None
    status: Optional[str] = None
    type: Optional[str] = None
    location: Optional[str] = None
    notes: Optional[str] = None

class AppointmentResponse(AppointmentBase):
    id: str
    customer_id: str
    officer_id: Optional[str] = None

    class Config:
        from_attributes = True

    def to_frontend(self, customer: Optional[UserResponse] = None, officer: Optional[UserResponse] = None):
        return {
            "id": self.id,
            "title": self.title,
            "customer": customer.to_frontend() if customer else None,
            "officer": officer.to_frontend() if officer else None,
            "date": self.date,
            "time": self.time,
            "duration": self.duration,
            "status": self.status,
            "type": self.type,
            "location": self.location,
            "notes": self.notes
        }
