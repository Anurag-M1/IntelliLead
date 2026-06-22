import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime
from app.database.base_class import Base

class User(Base):
    id = Column(String, primary_key=True, default=lambda: f"u_{uuid.uuid4().hex[:8]}", index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, index=True, nullable=True)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False, default="viewer")  # super_admin, admin, support_agent, viewer, customer
    department = Column(String, nullable=True)
    status = Column(String, nullable=False, default="active")  # active, inactive
    joined_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    avatar = Column(String, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "role": self.role,
            "department": self.department,
            "status": self.status,
            "joinedAt": self.joined_at.isoformat() if self.joined_at else None,
            "lastActive": self.last_active.isoformat() if self.last_active else None,
            "avatar": self.avatar,
        }
