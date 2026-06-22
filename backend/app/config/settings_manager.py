import os
import json
from app.config.settings import settings

AI_SETTINGS_FILE = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "config",
    "ai_settings.json"
)

def get_defaults() -> dict:
    return {
        "active_provider": settings.ACTIVE_AI_PROVIDER,
        "openai_model": settings.OPENAI_MODEL,
        "gemini_model": settings.GEMINI_MODEL,
        "grok_model": settings.GROK_MODEL,
        "anthropic_model": settings.ANTHROPIC_MODEL,
        "system_prompt": settings.DEFAULT_SYSTEM_PROMPT,
        "confidence_threshold": settings.CONFIDENCE_THRESHOLD,
    }

def load_ai_settings() -> dict:
    """
    Load dynamic AI settings from disk or return default configurations from env.
    """
    if os.path.exists(AI_SETTINGS_FILE):
        try:
            with open(AI_SETTINGS_FILE, "r") as f:
                data = json.load(f)
                # Ensure all default keys are present in case the file is partial
                defaults = get_defaults()
                for k, v in defaults.items():
                    if k not in data:
                        data[k] = v
                return data
        except Exception:
            pass
    return get_defaults()

def save_ai_settings(data: dict):
    """
    Save new AI configurations persistently to disk.
    """
    os.makedirs(os.path.dirname(AI_SETTINGS_FILE), exist_ok=True)
    with open(AI_SETTINGS_FILE, "w") as f:
        json.dump(data, f, indent=4)
