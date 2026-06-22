from typing import Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    department: Optional[str] = None
    avatar: Optional[str] = None
    status: str = "active"  # active, inactive

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None  # super_admin, admin, support_agent, viewer, customer
    department: Optional[str] = None
    avatar: Optional[str] = None
    status: Optional[str] = None

class UserResponse(UserBase):
    id: str
    role: str
    joined_at: datetime
    last_active: datetime
    ticket_count: int = 0
    appointment_count: int = 0

    class Config:
        from_attributes = True

    # Support camelCase properties for frontend consumption
    def to_frontend(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "avatar": self.avatar,
            "role": self.role,
            "department": self.department,
            "status": self.status,
            "joinedAt": self.joined_at.isoformat() if self.joined_at else None,
            "lastActive": self.last_active.isoformat() if self.last_active else None,
            "ticketCount": self.ticket_count,
            "appointmentCount": self.appointment_count
        }
