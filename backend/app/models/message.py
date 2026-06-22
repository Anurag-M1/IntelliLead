import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base_class import Base

class Message(Base):
    id = Column(String, primary_key=True, default=lambda: f"m_{uuid.uuid4().hex[:8]}", index=True)
    conversation_id = Column(String, ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False)
    sender_id = Column(String, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    sender_name = Column(String, nullable=False)
    content = Column(String, nullable=False)
    type = Column(String, nullable=False, default="text")  # text, image, document, voice, system
    timestamp = Column(DateTime, default=datetime.utcnow)
    is_bot = Column(Boolean, nullable=False, default=False)
    is_customer = Column(Boolean, nullable=False, default=False)
    status = Column(String, nullable=False, default="sent")  # sent, delivered, read

    # Relationships
    conversation = relationship("Conversation", back_populates="messages")
    sender = relationship("User", foreign_keys=[sender_id])

    def to_dict(self):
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
