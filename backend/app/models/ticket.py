import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database.base_class import Base

class Ticket(Base):
    id = Column(String, primary_key=True, default=lambda: f"TKT-{uuid.uuid4().hex[:6].upper()}", index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    assignee_id = Column(String, ForeignKey("users.id"), nullable=True)
    status = Column(String, nullable=False, default="open")  # open, pending, escalated, resolved, closed
    priority = Column(String, nullable=False, default="medium")  # low, medium, high, critical
    category = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    tags = Column(JSON, nullable=True)  # List of tags e.g. ["billing", "dispute"]

    # Relationships
    customer = relationship("User", foreign_keys=[customer_id])
    assignee = relationship("User", foreign_keys=[assignee_id])

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "customer": self.customer.to_dict() if self.customer else None,
            "assignee": self.assignee.to_dict() if self.assignee else None,
            "status": self.status,
            "priority": self.priority,
            "category": self.category,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
            "tags": self.tags or [],
        }
