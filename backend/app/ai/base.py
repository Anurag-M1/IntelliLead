from abc import ABC, abstractmethod
from typing import Generator

class BaseProvider(ABC):
    @abstractmethod
    def generate(self, prompt: str, system_prompt: str = None) -> str:
        """
        Generate a text response from the AI model.
        """
        pass

    @abstractmethod
    def stream(self, prompt: str, system_prompt: str = None) -> Generator[str, None, None]:
        """
        Stream the text response from the AI model.
        """
        pass

    @abstractmethod
    def vision(self, image_bytes: bytes, prompt: str, mime_type: str) -> str:
        """
        Analyze an image and return textual interpretation / answer prompts about it.
        """
        pass

    @abstractmethod
    def speech_to_text(self, audio_bytes: bytes, filename: str) -> str:
        """
        Transcribe speech audio file into text.
        """
        pass
