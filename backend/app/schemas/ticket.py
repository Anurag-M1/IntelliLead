from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.user import UserResponse

class TicketBase(BaseModel):
    title: str
    description: str
    priority: str = "medium"  # low, medium, high, critical
    category: Optional[str] = None
    tags: Optional[List[str]] = None

class TicketCreate(TicketBase):
    customer_id: str

class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    assignee_id: Optional[str] = None
    status: Optional[str] = None  # open, pending, escalated, resolved, closed
    priority: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None

class TicketResponse(TicketBase):
    id: str
    customer_id: str
    assignee_id: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

    def to_frontend(self, customer: Optional[UserResponse] = None, assignee: Optional[UserResponse] = None):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "customer": customer.to_frontend() if customer else None,
            "assignee": assignee.to_frontend() if assignee else None,
            "status": self.status,
            "priority": self.priority,
            "category": self.category,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
            "tags": self.tags or []
        }
