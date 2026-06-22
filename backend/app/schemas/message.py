from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class MessageBase(BaseModel):
    content: str
    type: str = "text"  # text, image, document, voice, system
    status: str = "sent"  # sent, delivered, read

class MessageCreate(BaseModel):
    content: str
    type: str = "text"

class MessageResponse(MessageBase):
    id: str
    conversation_id: str
    sender_id: Optional[str] = None
    sender_name: str
    timestamp: datetime
    is_bot: bool
    is_customer: bool

    class Config:
        from_attributes = True

    def to_frontend(self):
        return {
            "id": self.id,
            "conversationId": self.conversation_id,
            "senderId": self.sender_id,
            "senderName": self.sender_name,
            "content": self.content,
            "type": self.type,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "isBot": self.is_bot,
            "isCustomer": self.is_customer,
            "status": self.status,
        }
