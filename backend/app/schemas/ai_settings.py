from typing import Optional
from pydantic import BaseModel, Field

class AISettingsUpdate(BaseModel):
    active_provider: Optional[str] = Field(None, description="grok | gemini | openai | anthropic")
    openai_model: Optional[str] = None
    gemini_model: Optional[str] = None
    grok_model: Optional[str] = None
    anthropic_model: Optional[str] = None
    system_prompt: Optional[str] = None
    confidence_threshold: Optional[float] = Field(None, ge=0.0, le=1.0)

class AISettingsResponse(BaseModel):
    active_provider: str
    openai_model: str
    gemini_model: str
    grok_model: str
    anthropic_model: str
    system_prompt: str
    confidence_threshold: float
