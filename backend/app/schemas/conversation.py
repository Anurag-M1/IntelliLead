from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.user import UserResponse
from app.schemas.message import MessageResponse

class ConversationBase(BaseModel):
    customer_id: str
    agent_id: Optional[str] = None
    status: str = "open"  # open, pending, escalated, resolved
    channel: str = "whatsapp"  # whatsapp, email, web

class ConversationCreate(BaseModel):
    customer_phone: str
    customer_name: str
    channel: str = "whatsapp"

class ConversationUpdate(BaseModel):
    agent_id: Optional[str] = None
    status: Optional[str] = None

class ConversationResponse(ConversationBase):
    id: str
    last_message: Optional[str] = None
    last_message_at: datetime
    unread_count: int = 0

    class Config:
        from_attributes = True

    def to_frontend(self, customer_user: Optional[UserResponse] = None, agent_user: Optional[UserResponse] = None, messages: Optional[List[MessageResponse]] = None):
        return {
            "id": self.id,
            "customer": customer_user.to_frontend() if customer_user else None,
            "agent": agent_user.to_frontend() if agent_user else None,
            "status": self.status,
            "channel": self.channel,
            "lastMessage": self.last_message,
            "lastMessageAt": self.last_message_at.isoformat() if self.last_message_at else None,
            "unreadCount": self.unread_count,
            "messages": [m.to_frontend() for m in messages] if messages else []
        }
