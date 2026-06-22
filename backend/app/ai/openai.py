import io
import base64
from typing import Generator
from openai import OpenAI
from app.ai.base import BaseProvider
from app.config.settings import settings

class OpenAIProvider(BaseProvider):
    def __init__(self):
        self.is_mock = not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY == "mock-key-for-testing"
        if not self.is_mock:
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        else:
            self.client = None
        self.model = settings.OPENAI_MODEL

    def generate(self, prompt: str, system_prompt: str = None) -> str:
        if self.is_mock:
            # Handle standard mock responses for testing
            if "IPL" in prompt or "ipl" in prompt:
                return "I can only assist with company-related information."
            return f"Mock OpenAI response for prompt: {prompt}"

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
            yield f"Mock OpenAI stream response"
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
            return "Mock OpenAI vision analysis: [Detected business card with contact details]"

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
            return "Need to speak with a human support agent about my ticket"

        audio_file = io.BytesIO(audio_bytes)
        audio_file.name = filename

        transcript = self.client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )
        return transcript.text
