import io
import base64
from typing import Generator
from openai import OpenAI
from app.ai.base import BaseProvider
from app.config.settings import settings

class GrokProvider(BaseProvider):
    def __init__(self):
        self.is_mock = not settings.GROK_API_KEY or settings.GROK_API_KEY == "mock-key-for-testing"
        if not self.is_mock:
            self.client = OpenAI(
                api_key=settings.GROK_API_KEY,
                base_url="https://api.x.ai/v1"
            )
            # If OpenAI API key is available, we use it as a fallback for audio transcription
            if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "mock-key-for-testing":
                self.whisper_client = OpenAI(api_key=settings.OPENAI_API_KEY)
            else:
                self.whisper_client = None
        else:
            self.client = None
            self.whisper_client = None
        self.model = settings.GROK_MODEL

    def generate(self, prompt: str, system_prompt: str = None) -> str:
        if self.is_mock:
            if "IPL" in prompt or "ipl" in prompt:
                return "I can only assist with company-related information."
            return f"Mock Grok response for prompt: {prompt}"

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.0
        )
        return response.choices[0].message.content

    def stream(self, prompt: str, system_prompt: str = None) -> Generator[str, None, None]:
        if self.is_mock:
            yield "Mock Grok stream response"
            return

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.0,
            stream=True
        )
        for chunk in response:
            if chunk.choices and len(chunk.choices) > 0 and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    def vision(self, image_bytes: bytes, prompt: str, mime_type: str) -> str:
        if self.is_mock:
            return "Mock Grok vision analysis: [Detected invoice sheet with details]"

        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        image_url = f"data:{mime_type};base64,{base64_image}"

        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": image_url}}
                ]
            }
        ]

        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.0
        )
        return response.choices[0].message.content

    def speech_to_text(self, audio_bytes: bytes, filename: str) -> str:
        if self.is_mock:
            return "I need to dispute my invoice and speak with a manager"

        if not self.whisper_client:
            raise NotImplementedError(
                "Grok does not support native speech-to-text. Please configure an OPENAI_API_KEY to enable Whisper transcription fallback."
            )

        audio_file = io.BytesIO(audio_bytes)
        audio_file.name = filename

        transcript = self.whisper_client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
        return transcript.text
