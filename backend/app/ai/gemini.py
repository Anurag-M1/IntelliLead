from typing import Generator
import google.generativeai as genai
from app.ai.base import BaseProvider
from app.config.settings import settings

class GeminiProvider(BaseProvider):
    def __init__(self):
        self.is_mock = not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "mock-key-for-testing"
        if not self.is_mock:
            genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model_name = settings.GEMINI_MODEL

    def generate(self, prompt: str, system_prompt: str = None) -> str:
        if self.is_mock:
            if "IPL" in prompt or "ipl" in prompt:
                return "I can only assist with company-related information."
            return f"Mock Gemini response for prompt: {prompt}"

        # Setup generative model with optional system prompt
        model = genai.GenerativeModel(
            model_name=self.model_name,
            system_instruction=system_prompt if system_prompt else None
        )
        response = model.generate_content(prompt)
        return response.text

    def stream(self, prompt: str, system_prompt: str = None) -> Generator[str, None, None]:
        if self.is_mock:
            yield "Mock Gemini stream response"
            return

        model = genai.GenerativeModel(
            model_name=self.model_name,
            system_instruction=system_prompt if system_prompt else None
        )
        response = model.generate_content(prompt, stream=True)
        for chunk in response:
            if chunk.text:
                yield chunk.text

    def vision(self, image_bytes: bytes, prompt: str, mime_type: str) -> str:
        if self.is_mock:
            return "Mock Gemini vision analysis: [Detected shipping container manifest document]"

        model = genai.GenerativeModel(model_name=self.model_name)
        response = model.generate_content([
            {"mime_type": mime_type, "data": image_bytes},
            prompt
        ])
        return response.text

    def speech_to_text(self, audio_bytes: bytes, filename: str) -> str:
        if self.is_mock:
            return "Need to book an appointment for permit renewal tomorrow morning"

        # Map file extensions to supported mime types
        mime_type = "audio/ogg"
        if filename.endswith(".mp3"):
            mime_type = "audio/mp3"
        elif filename.endswith(".wav"):
            mime_type = "audio/wav"
        elif filename.endswith(".m4a"):
            mime_type = "audio/m4a"

        model = genai.GenerativeModel(model_name=self.model_name)
        response = model.generate_content([
            {"mime_type": mime_type, "data": audio_bytes},
            "Please transcribe the following audio recording into text format. Provide only the transcription, without adding commentary."
        ])
        return response.text.strip()
