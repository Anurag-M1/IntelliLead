import httpx
import logging
import base64
from typing import Union
from app.whatsapp.base import BaseWhatsAppProvider
from app.config.settings import settings

logger = logging.getLogger(__name__)

class EvolutionProvider(BaseWhatsAppProvider):
    def __init__(self):
        self.is_mock = (
            not settings.EVOLUTION_API_URL 
            or "mock" in settings.EVOLUTION_API_URL 
            or settings.EVOLUTION_API_TOKEN == "mock-evolution-token"
        )
        self.api_url = settings.EVOLUTION_API_URL
        self.api_token = settings.EVOLUTION_API_TOKEN
        self.instance_name = settings.EVOLUTION_INSTANCE_NAME
        self.headers = {
            "apikey": self.api_token or "",
            "Content-Type": "application/json"
        }

    def send_message(self, to: str, text: str) -> dict:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Evolution] Sending message to {to}: {text}")
            return {"status": "sent", "to": to, "message": text, "messageId": "mock_id_123"}

        url = f"{self.api_url}/message/sendText/{self.instance_name}"
        payload = {
            "number": to,
            "options": {
                "delay": 500,
                "presence": "composing"
            },
            "textMessage": {
                "text": text
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(url, headers=self.headers, json=payload, timeout=10.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send message via Evolution API: {e}")
            return {"status": "failed", "error": str(e)}

    def send_image(self, to: str, image_url_or_bytes: Union[str, bytes], filename: str = None, caption: str = None) -> dict:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Evolution] Sending image to {to}: [binary or url]")
            return {"status": "sent", "to": to, "mediaType": "image"}

        media_data = image_url_or_bytes
        if isinstance(image_url_or_bytes, bytes):
            b64_str = base64.b64encode(image_url_or_bytes).decode('utf-8')
            media_data = f"data:image/jpeg;base64,{b64_str}"

        url = f"{self.api_url}/message/sendMedia/{self.instance_name}"
        payload = {
            "number": to,
            "options": {
                "delay": 500,
                "presence": "composing"
            },
            "mediaMessage": {
                "mediatype": "image",
                "media": media_data,
                "caption": caption or "",
                "fileName": filename or "image.jpg"
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(url, headers=self.headers, json=payload, timeout=15.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send image via Evolution API: {e}")
            return {"status": "failed", "error": str(e)}

    def send_document(self, to: str, doc_url_or_bytes: Union[str, bytes], filename: str = None, caption: str = None) -> dict:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Evolution] Sending document to {to}: {filename}")
            return {"status": "sent", "to": to, "mediaType": "document"}

        media_data = doc_url_or_bytes
        if isinstance(doc_url_or_bytes, bytes):
            b64_str = base64.b64encode(doc_url_or_bytes).decode('utf-8')
            media_data = f"data:application/pdf;base64,{b64_str}"

        url = f"{self.api_url}/message/sendMedia/{self.instance_name}"
        payload = {
            "number": to,
            "options": {
                "delay": 500,
                "presence": "composing"
            },
            "mediaMessage": {
                "mediatype": "document",
                "media": media_data,
                "caption": caption or "",
                "fileName": filename or "document.pdf"
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(url, headers=self.headers, json=payload, timeout=15.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send document via Evolution API: {e}")
            return {"status": "failed", "error": str(e)}

    def send_audio(self, to: str, audio_url_or_bytes: Union[str, bytes], filename: str = None) -> dict:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Evolution] Sending audio to {to}")
            return {"status": "sent", "to": to, "mediaType": "audio"}

        media_data = audio_url_or_bytes
        if isinstance(audio_url_or_bytes, bytes):
            b64_str = base64.b64encode(audio_url_or_bytes).decode('utf-8')
            media_data = f"data:audio/ogg;base64,{b64_str}"

        url = f"{self.api_url}/message/sendMedia/{self.instance_name}"
        payload = {
            "number": to,
            "options": {
                "delay": 500,
                "presence": "recording"
            },
            "mediaMessage": {
                "mediatype": "audio",
                "media": media_data,
                "fileName": filename or "voice.ogg"
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(url, headers=self.headers, json=payload, timeout=15.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send audio via Evolution API: {e}")
            return {"status": "failed", "error": str(e)}

    def mark_read(self, message_id: str) -> bool:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Evolution] Marking message read: {message_id}")
            return True

        url = f"{self.api_url}/chat/markRead/{self.instance_name}"
        payload = {"messageId": message_id}
        try:
            with httpx.Client() as client:
                response = client.post(url, headers=self.headers, json=payload, timeout=5.0)
                return response.status_code in [200, 201]
        except Exception as e:
            logger.error(f"Failed to mark read via Evolution API: {e}")
            return False

    def typing_indicator(self, to: str, status: str = "composing") -> bool:
        # status can be: composing, recording, paused
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Evolution] Typing indicator for {to}: {status}")
            return True

        url = f"{self.api_url}/instance/sendPresence/{self.instance_name}"
        payload = {
            "number": to,
            "presence": status
        }
        try:
            with httpx.Client() as client:
                response = client.post(url, headers=self.headers, json=payload, timeout=5.0)
                return response.status_code in [200, 201]
        except Exception as e:
            logger.error(f"Failed to send presence indicator via Evolution API: {e}")
            return False
