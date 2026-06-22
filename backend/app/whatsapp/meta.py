import httpx
import logging
from typing import Union
from app.whatsapp.base import BaseWhatsAppProvider
from app.config.settings import settings

logger = logging.getLogger(__name__)

class MetaProvider(BaseWhatsAppProvider):
    def __init__(self):
        self.is_mock = (
            not settings.META_ACCESS_TOKEN 
            or "mock" in settings.META_ACCESS_TOKEN 
            or settings.META_PHONE_NUMBER_ID == "mock-phone-id"
        )
        self.api_url = settings.META_API_URL
        self.phone_number_id = settings.META_PHONE_NUMBER_ID
        self.access_token = settings.META_ACCESS_TOKEN
        self.headers = {
            "Authorization": f"Bearer {self.access_token or ''}",
            "Content-Type": "application/json"
        }
        self.send_url = f"{self.api_url}/{self.phone_number_id}/messages"

    def send_message(self, to: str, text: str) -> dict:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Meta] Sending message to {to}: {text}")
            return {"status": "sent", "to": to, "message": text, "messageId": "mock_meta_id_123"}

        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "type": "text",
            "text": {
                "preview_url": False,
                "body": text
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(self.send_url, headers=self.headers, json=payload, timeout=10.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send message via Meta Cloud API: {e}")
            return {"status": "failed", "error": str(e)}

    def send_image(self, to: str, image_url_or_bytes: Union[str, bytes], filename: str = None, caption: str = None) -> dict:
        if self.is_mock or isinstance(image_url_or_bytes, bytes):
            logger.info(f"[Mock WhatsApp Meta] Sending image to {to} (bytes/mock)")
            return {"status": "sent", "to": to, "mediaType": "image"}

        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "type": "image",
            "image": {
                "link": image_url_or_bytes,
                "caption": caption or ""
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(self.send_url, headers=self.headers, json=payload, timeout=15.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send image via Meta Cloud API: {e}")
            return {"status": "failed", "error": str(e)}

    def send_document(self, to: str, doc_url_or_bytes: Union[str, bytes], filename: str = None, caption: str = None) -> dict:
        if self.is_mock or isinstance(doc_url_or_bytes, bytes):
            logger.info(f"[Mock WhatsApp Meta] Sending document to {to}: {filename}")
            return {"status": "sent", "to": to, "mediaType": "document"}

        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "type": "document",
            "document": {
                "link": doc_url_or_bytes,
                "filename": filename or "document.pdf",
                "caption": caption or ""
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(self.send_url, headers=self.headers, json=payload, timeout=15.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send document via Meta Cloud API: {e}")
            return {"status": "failed", "error": str(e)}

    def send_audio(self, to: str, audio_url_or_bytes: Union[str, bytes], filename: str = None) -> dict:
        if self.is_mock or isinstance(audio_url_or_bytes, bytes):
            logger.info(f"[Mock WhatsApp Meta] Sending audio to {to}")
            return {"status": "sent", "to": to, "mediaType": "audio"}

        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "type": "audio",
            "audio": {
                "link": audio_url_or_bytes
            }
        }
        try:
            with httpx.Client() as client:
                response = client.post(self.send_url, headers=self.headers, json=payload, timeout=15.0)
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Failed to send audio via Meta Cloud API: {e}")
            return {"status": "failed", "error": str(e)}

    def mark_read(self, message_id: str) -> bool:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Meta] Marking message read: {message_id}")
            return True

        payload = {
            "messaging_product": "whatsapp",
            "status": "read",
            "message_id": message_id
        }
        try:
            with httpx.Client() as client:
                response = client.post(self.send_url, headers=self.headers, json=payload, timeout=5.0)
                return response.status_code in [200, 201]
        except Exception as e:
            logger.error(f"Failed to mark read via Meta Cloud API: {e}")
            return False

    def typing_indicator(self, to: str, status: str = "composing") -> bool:
        if self.is_mock:
            logger.info(f"[Mock WhatsApp Meta] Typing indicator for {to}: {status}")
            return True

        action = "typing_on" if status in ["composing", "recording"] else "typing_off"
        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": to,
            "sender_action": action
        }
        try:
            with httpx.Client() as client:
                response = client.post(self.send_url, headers=self.headers, json=payload, timeout=5.0)
                return response.status_code in [200, 201]
        except Exception as e:
            logger.error(f"Failed to send typing indicator via Meta Cloud API: {e}")
            return False
