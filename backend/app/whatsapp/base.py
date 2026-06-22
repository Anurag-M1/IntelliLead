from abc import ABC, abstractmethod
from typing import Union

class BaseWhatsAppProvider(ABC):
    @abstractmethod
    def send_message(self, to: str, text: str) -> dict:
        """
        Send a text message to a WhatsApp recipient.
        """
        pass

    @abstractmethod
    def send_image(self, to: str, image_url_or_bytes: Union[str, bytes], filename: str = None, caption: str = None) -> dict:
        """
        Send an image to a WhatsApp recipient.
        """
        pass

    @abstractmethod
    def send_document(self, to: str, doc_url_or_bytes: Union[str, bytes], filename: str = None, caption: str = None) -> dict:
        """
        Send a document (PDF, DOCX, XLSX, etc.) to a WhatsApp recipient.
        """
        pass

    @abstractmethod
    def send_audio(self, to: str, audio_url_or_bytes: Union[str, bytes], filename: str = None) -> dict:
        """
        Send an audio note (OGG, MP3, etc.) to a WhatsApp recipient.
        """
        pass

    @abstractmethod
    def mark_read(self, message_id: str) -> bool:
        """
        Mark an incoming message as read.
        """
        pass

    @abstractmethod
    def typing_indicator(self, to: str, status: str = "composing") -> bool:
        """
        Set typing presence indicator (composing, recording, paused).
        """
        pass

