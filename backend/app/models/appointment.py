import uuid
from sqlalchemy import Column, String, Integer, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base_class import Base

class Appointment(Base):
    id = Column(String, primary_key=True, default=lambda: f"APT-{uuid.uuid4().hex[:6].upper()}", index=True)
    title = Column(String, nullable=False)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    officer_id = Column(String, ForeignKey("users.id"), nullable=True)
    date = Column(String, nullable=False)  # YYYY-MM-DD
    time = Column(String, nullable=False)  # HH:MM
    duration = Column(Integer, nullable=False, default=30)  # in minutes
    status = Column(String, nullable=False, default="scheduled")  # scheduled, approved, rejected, completed, cancelled
    type = Column(String, nullable=False, default="Virtual")  # Virtual, In-Person, On-Site
    location = Column(String, nullable=True)  # Room, Teams link, Sandton Sandton, etc.
    notes = Column(String, nullable=True)

    # Relationships
    customer = relationship("User", foreign_keys=[customer_id])
    officer = relationship("User", foreign_keys=[officer_id])

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "customer": self.customer.to_dict() if self.customer else None,
            "officer": self.officer.to_dict() if self.officer else None,
            "date": self.date,
            "time": self.time,
            "duration": self.duration,
            "status": self.status,
            "type": self.type,
            "location": self.location,
            "notes": self.notes,
        }
