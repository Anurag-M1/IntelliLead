from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.ai_settings import AISettingsResponse, AISettingsUpdate
from app.config.settings_manager import load_ai_settings, save_ai_settings
from app.models.user import User
from app.models.log import AuditLog
from app.auth.dependencies import get_admin

router = APIRouter()

@router.get("/", response_model=AISettingsResponse)
def read_ai_settings(
    current_user: User = Depends(get_admin)
) -> Any:
    """
    Retrieve active AI configuration parameters. (Admin or Super Admin access required)
    """
    settings_data = load_ai_settings()
    return settings_data

@router.put("/", response_model=AISettingsResponse)
def update_ai_settings(
    settings_in: AISettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin)
) -> Any:
    """
    Update AI configurations (active LLM provider, prompt template, model defaults, confidence threshold).
    Changes are dynamically persisted to configuration store. (Admin or Super Admin access required)
    """
    current_settings = load_ai_settings()
    update_data = settings_in.model_dump(exclude_unset=True)
    
    # Merge updates
    for field, value in update_data.items():
        current_settings[field] = value
        
    save_ai_settings(current_settings)

    # Log action in Audit Logs
    audit = AuditLog(
        user=current_user.name,
        action="Updated AI Settings",
        resource="AI Configuration",
        details=f"Modified settings: {list(update_data.keys())}",
        category="ai"
    )
    db.add(audit)
    db.commit()

    return current_settings

from app.schemas.prompt import PromptResponse, PromptUpdate
from app.services.prompt import PromptService
from typing import List

@router.get("/prompts", response_model=List[PromptResponse])
def get_prompts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin)
) -> Any:
    """
    Retrieve all system prompts.
    """
    return PromptService.get_all_prompts(db)

@router.put("/prompts/{prompt_id}", response_model=PromptResponse)
def update_prompt(
    prompt_id: str,
    prompt_in: PromptUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin)
) -> Any:
    """
    Update a system prompt.
    """
    prompt = PromptService.update_prompt(db, prompt_id, prompt_in.content)
    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prompt '{prompt_id}' not found."
        )
    return prompt

