import hashlib
import logging
import numpy as np
from typing import List
from app.config.settings import settings

logger = logging.getLogger(__name__)

def get_embedding(text: str, provider_name: str = None) -> List[float]:
    """
    Generate vector embeddings for a given text.
    Uses the configured active provider (OpenAI or Gemini), 
    and falls back to a deterministic mock generator for testing.
    """
    provider = (provider_name or settings.ACTIVE_AI_PROVIDER).lower()
    
    # Check if we should use mock embeddings
    is_mock = False
    if provider == "openai":
        is_mock = not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY == "mock-key-for-testing"
    elif provider == "gemini":
        is_mock = not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "mock-key-for-testing"
    else:
        # Anthropic and Grok don't have native embeddings endpoints in standard configs,
        # so we fall back to OpenAI if configured, otherwise mock.
        if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "mock-key-for-testing":
            provider = "openai"
            is_mock = False
        else:
            is_mock = True

    if is_mock:
        # Return a deterministic mock vector based on the SHA-256 hash of the text.
        # This allows vector similarity searches to function deterministically in tests!
        vector_size = 1536 if provider in ["openai", "grok", "anthropic"] else 768
        
        # Calculate text hash
        hash_digest = hashlib.sha256(text.encode("utf-8")).digest()
        
        # Seed numpy generator with hash bytes
        seed = int.from_bytes(hash_digest[:4], byteorder="big")
        np.random.seed(seed)
        
        # Generate normalized random vector
        vec = np.random.randn(vector_size)
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
            
        return vec.tolist()

    try:
        if provider == "openai":
            from openai import OpenAI
            client = OpenAI(api_key=settings.OPENAI_API_KEY)
            # Use standard text-embedding-3-small
            response = client.embeddings.create(
                input=[text],
                model="text-embedding-3-small"
            )
            return response.data[0].embedding

        elif provider == "gemini":
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            response = genai.embed_content(
                model="models/embedding-001",
                content=text,
                task_type="retrieval_document"
            )
            # Check response format
            return response["embedding"][0]

        else:
            # Fallback mock
            return [0.0] * 1536

    except Exception as e:
        logger.error(f"Failed to generate embedding with provider {provider}: {e}. Falling back to mock.")
        # Fallback to zero vector or hash vector
        return [0.0] * (1536 if provider != "gemini" else 768)
