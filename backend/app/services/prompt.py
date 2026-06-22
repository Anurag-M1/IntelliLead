import logging
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from app.models.prompt import Prompt
from app.config.settings import settings

logger = logging.getLogger(__name__)

DEFAULT_PROMPTS = {
    "system_prompt": {
        "name": "System Prompt",
        "content": settings.DEFAULT_SYSTEM_PROMPT
    },
    "appointment_prompt": {
        "name": "Appointment Prompt",
        "content": "You are an appointment scheduling assistant. Guide the customer through booking an appointment. Ask for their preferred date (YYYY-MM-DD) and time (HH:MM). Be polite and professional."
    },
    "handoff_prompt": {
        "name": "Human Handoff Prompt",
        "content": "You are the handoff coordinator. Inform the customer that a human agent is taking over, and guide them through collecting the necessary escalation details."
    },
    "complaint_prompt": {
        "name": "Complaint Prompt",
        "content": "You are a customer complaint handler. Be empathetic, validate the customer's issue, gather necessary reference numbers or invoice details, and escalate the matter."
    }
}

class PromptService:
    @staticmethod
    def get_prompt(db: Session, prompt_id: str) -> str:
        """
        Retrieves prompt text from database, initializing it with defaults if not found.
        """
        record = db.query(Prompt).filter(Prompt.id == prompt_id).first()
        if record:
            return record.content

        # Fallback to default
        default_info = DEFAULT_PROMPTS.get(prompt_id)
        if default_info:
            logger.info(f"Prompt '{prompt_id}' not found in DB. Creating with default values.")
            try:
                record = Prompt(
                    id=prompt_id,
                    name=default_info["name"],
                    content=default_info["content"]
                )
                db.add(record)
                db.commit()
                db.refresh(record)
                return record.content
            except Exception as e:
                logger.error(f"Failed to save default prompt '{prompt_id}' to DB: {e}")
                db.rollback()
                return default_info["content"]

        return ""

    @staticmethod
    def get_all_prompts(db: Session) -> list[Prompt]:
        """
        Returns all prompts in the database, seeding defaults first if missing.
        """
        for p_id in DEFAULT_PROMPTS.keys():
            # Trigger get_prompt to ensure it is seeded in DB
            PromptService.get_prompt(db, p_id)
        return db.query(Prompt).all()

    @staticmethod
    def update_prompt(db: Session, prompt_id: str, content: str) -> Optional[Prompt]:
        """
        Update the content of a prompt in the database.
        """
        record = db.query(Prompt).filter(Prompt.id == prompt_id).first()
        if not record:
            default_info = DEFAULT_PROMPTS.get(prompt_id)
            if not default_info:
                return None
            record = Prompt(
                id=prompt_id,
                name=default_info["name"],
                content=content
            )
            db.add(record)
        else:
            record.content = content
            record.updated_at = datetime.utcnow()
        
        try:
            db.commit()
            db.refresh(record)
            return record
        except Exception as e:
            logger.error(f"Failed to update prompt '{prompt_id}': {e}")
            db.rollback()
            return None
