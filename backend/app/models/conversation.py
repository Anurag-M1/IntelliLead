import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base_class import Base

class Conversation(Base):
    id = Column(String, primary_key=True, default=lambda: f"c_{uuid.uuid4().hex[:8]}", index=True)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    agent_id = Column(String, ForeignKey("users.id"), nullable=True)
    status = Column(String, nullable=False, default="open")  # open, pending, escalated, resolved
    channel = Column(String, nullable=False, default="whatsapp")  # whatsapp, email, web
    last_message = Column(String, nullable=True)
    last_message_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    unread_count = Column(Integer, nullable=False, default=0)

    # Stateful handoff columns
    handoff_state = Column(String, nullable=True)  # collecting_reason, collecting_date, collecting_time
    handoff_reason = Column(String, nullable=True)
    handoff_date = Column(String, nullable=True)
    handoff_time = Column(String, nullable=True)

    # Relationships
    customer = relationship("User", foreign_keys=[customer_id])
    agent = relationship("User", foreign_keys=[agent_id])
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "customer": self.customer.to_dict() if self.customer else None,
            "agent": self.agent.to_dict() if self.agent else None,
            "status": self.status,
            "channel": self.channel,
            "lastMessage": self.last_message,
            "lastMessageAt": self.last_message_at.isoformat() if self.last_message_at else None,
            "unreadCount": self.unread_count,
        }
