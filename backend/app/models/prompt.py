from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text
from app.database.base_class import Base

class Prompt(Base):
    id = Column(String, primary_key=True, index=True) # system_prompt, appointment_prompt, handoff_prompt, complaint_prompt
    name = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "content": self.content,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None
        }
