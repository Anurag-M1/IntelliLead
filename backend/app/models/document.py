import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database.base_class import Base

class Document(Base):
    id = Column(String, primary_key=True, default=lambda: f"d_{uuid.uuid4().hex[:8]}", index=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # pdf, doc, xlsx, txt, csv
    category = Column(String, nullable=True)
    version = Column(String, nullable=False, default="1.0")
    status = Column(String, nullable=False, default="draft")  # indexed, processing, draft, failed
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    uploaded_by = Column(String, nullable=True)  # User ID or username
    size = Column(String, nullable=True)  # e.g., "1.2 MB"
    chunks = Column(Integer, nullable=False, default=0)
    folder = Column(String, nullable=False, default="General")
    file_path = Column(String, nullable=True)

    # Relationships
    document_chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "type": self.type,
            "category": self.category,
            "version": self.version,
            "status": self.status,
            "uploadedAt": self.uploaded_at.isoformat() if self.uploaded_at else None,
            "uploadedBy": self.uploaded_by,
            "size": self.size,
            "chunks": self.chunks,
            "folder": self.folder,
        }

class DocumentChunk(Base):
    id = Column(String, primary_key=True, default=lambda: f"chk_{uuid.uuid4().hex[:12]}", index=True)
    document_id = Column(String, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    content = Column(String, nullable=False)
    vector_id = Column(String, nullable=True)  # Corresponding Qdrant Point ID
    metadata_json = Column(JSON, nullable=True)

    # Relationships
    document = relationship("Document", back_populates="document_chunks")
