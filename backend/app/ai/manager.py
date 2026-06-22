from app.config.settings import settings
from app.ai.base import BaseProvider
from app.ai.openai import OpenAIProvider
from app.ai.gemini import GeminiProvider
from app.ai.grok import GrokProvider
from app.ai.anthropic import AnthropicProvider

_providers = {
    "openai": OpenAIProvider,
    "gemini": GeminiProvider,
    "grok": GrokProvider,
    "anthropic": AnthropicProvider
}

def get_provider(name: str = None) -> BaseProvider:
    """
    Get the configured AI provider. Falls back to settings.ACTIVE_AI_PROVIDER.
    """
    provider_name = (name or settings.ACTIVE_AI_PROVIDER).lower()
    if provider_name not in _providers:
        raise ValueError(f"Unknown AI provider: {provider_name}. Supported: {list(_providers.keys())}")
    return _providers[provider_name]()
