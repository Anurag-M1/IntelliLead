from app.config.settings import settings
from app.whatsapp.base import BaseWhatsAppProvider
from app.whatsapp.evolution import EvolutionProvider
from app.whatsapp.meta import MetaProvider

_providers = {
    "evolution": EvolutionProvider,
    "meta": MetaProvider
}

def get_whatsapp_provider(name: str = None) -> BaseWhatsAppProvider:
    """
    Get the configured WhatsApp provider. Falls back to settings.ACTIVE_WHATSAPP_PROVIDER.
    """
    provider_name = (name or settings.ACTIVE_WHATSAPP_PROVIDER).lower()
    if provider_name not in _providers:
        raise ValueError(f"Unknown WhatsApp provider: {provider_name}. Supported: {list(_providers.keys())}")
    return _providers[provider_name]()
