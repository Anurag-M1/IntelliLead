from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class DocumentBase(BaseModel):
    name: str
    type: str  # pdf, doc, xlsx, txt, csv
    category: Optional[str] = None
    version: str = "1.0"
    status: str = "draft"  # indexed, processing, draft, failed
    uploaded_by: Optional[str] = None
    size: Optional[str] = None
    chunks: int = 0
    folder: str = "General"

class DocumentResponse(DocumentBase):
    id: str
    uploaded_at: datetime

    class Config:
        from_attributes = True

    def to_frontend(self):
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
            "folder": self.folder
        }
