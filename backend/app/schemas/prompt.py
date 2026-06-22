from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class PromptBase(BaseModel):
    id: str
    name: str
    content: str

class PromptCreate(PromptBase):
    pass

class PromptUpdate(BaseModel):
    name: Optional[str] = None
    content: Optional[str] = None

class PromptResponse(PromptBase):
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
