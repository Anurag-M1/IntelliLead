import json
import base64
from typing import Generator
import httpx
from app.ai.base import BaseProvider
from app.config.settings import settings

class AnthropicProvider(BaseProvider):
    def __init__(self):
        self.is_mock = not settings.ANTHROPIC_API_KEY or settings.ANTHROPIC_API_KEY == "mock-key-for-testing"
        self.api_key = settings.ANTHROPIC_API_KEY
        self.model = settings.ANTHROPIC_MODEL
        self.headers = {
            "x-api-key": self.api_key or "",
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        self.url = "https://api.anthropic.com/v1/messages"
        
        # Whisper fallback config
        self.openai_key = settings.OPENAI_API_KEY
        self.openai_is_mock = not self.openai_key or self.openai_key == "mock-key-for-testing"

    def generate(self, prompt: str, system_prompt: str = None) -> str:
        if self.is_mock:
            if "IPL" in prompt or "ipl" in prompt:
                return "I can only assist with company-related information."
            return f"Mock Anthropic response for prompt: {prompt}"

        payload = {
            "model": self.model,
            "max_tokens": 1024,
            "messages": [{"role": "user", "content": prompt}]
        }
        if system_prompt:
            payload["system"] = system_prompt

        with httpx.Client() as client:
            response = client.post(self.url, headers=self.headers, json=payload, timeout=30.0)
            response.raise_for_status()
            res_data = response.json()
            return res_data["content"][0]["text"]

    def stream(self, prompt: str, system_prompt: str = None) -> Generator[str, None, None]:
        if self.is_mock:
            yield "Mock Anthropic stream response"
            return

        payload = {
            "model": self.model,
            "max_tokens": 1024,
            "messages": [{"role": "user", "content": prompt}],
            "stream": True
        }
        if system_prompt:
            payload["system"] = system_prompt

        with httpx.Client() as client:
            with client.stream("POST", self.url, headers=self.headers, json=payload, timeout=30.0) as response:
                response.raise_for_status()
                for line in response.iter_lines():
                    if line.startswith("data:"):
                        data_str = line[5:].strip()
                        if data_str == "[DONE]":
                            break
                        try:
                            data_json = json.loads(data_str)
                            # Anthropic stream events: content_block_delta contains text delta
                            if data_json.get("type") == "content_block_delta":
                                delta = data_json.get("delta", {})
                                if delta.get("type") == "text_delta":
                                    yield delta.get("text", "")
                        except Exception:
                            continue

    def vision(self, image_bytes: bytes, prompt: str, mime_type: str) -> str:
        if self.is_mock:
            return "Mock Anthropic vision analysis: [Detected logistics SOP workflow chart]"

        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        payload = {
            "model": self.model,
            "max_tokens": 1024,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": mime_type,
                                "data": base64_image
                            }
                        },
                        {
                            "type": "text",
                            "text": prompt
                        }
                    ]
                }
            ]
        }

        with httpx.Client() as client:
            response = client.post(self.url, headers=self.headers, json=payload, timeout=30.0)
            response.raise_for_status()
            res_data = response.json()
            return res_data["content"][0]["text"]

    def speech_to_text(self, audio_bytes: bytes, filename: str) -> str:
        if self.is_mock:
            return "How can I renew my corporate vehicle transport permit online"

        if self.openai_is_mock:
            raise NotImplementedError(
                "Anthropic does not support native speech-to-text. Please configure an OPENAI_API_KEY to enable Whisper transcription fallback."
            )

        # Import OpenAI natively and run transcription
        from openai import OpenAI
        client = OpenAI(api_key=self.openai_key)
        audio_file = io.BytesIO(audio_bytes)
        audio_file.name = filename

        transcript = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
        return transcript.text
