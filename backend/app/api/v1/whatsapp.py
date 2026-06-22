import logging
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session
import httpx
from app.database.session import get_db
from app.config.settings import settings
from app.workflows.conversation_flow import ConversationFlow

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/webhook/evolution")
async def evolution_webhook(
    request: Request,
    db: Session = Depends(get_db)
) -> Any:
    """
    Webhook handler for Evolution API.
    Receives incoming WhatsApp events (messages, status updates).
    """
    try:
        payload = await request.json()
        event_type = payload.get("event")
        logger.info(f"Evolution Webhook received payload type: {event_type}")
        
        # Handle message status updates
        if event_type == "message-status.update":
            data = payload.get("data", {})
            key = data.get("key", {})
            msg_id = key.get("id")
            status_val = data.get("status")
            
            # Map status
            mapped_status = "sent"
            if status_val == "READ":
                mapped_status = "read"
            elif status_val == "DELIVERY_ACK":
                mapped_status = "delivered"
            
            if msg_id:
                from app.models.message import Message
                msg_rec = db.query(Message).filter(Message.id == msg_id).first()
                if msg_rec:
                    msg_rec.status = mapped_status
                    db.commit()
                    logger.info(f"Evolution Webhook: Updated message {msg_id} status to {mapped_status}")
                    return {"status": "success", "action": "status_update", "message_id": msg_id}
            return {"status": "ignored", "reason": "message_not_found_or_no_id"}
            
        # Only process message upserts
        if event_type != "messages.upsert":
            return {"status": "ignored", "event": event_type}

        data = payload.get("data", {})
        message = data.get("message", {})
        key = data.get("key", {})
        
        # Determine sender number (remoteJid contains number@s.whatsapp.net)
        remote_jid = key.get("remoteJid", "")
        if not remote_jid or "@g.us" in remote_jid:  # Ignore groups
            return {"status": "ignored", "reason": "group_or_missing_jid"}
            
        from_number = remote_jid.split("@")[0]
        sender_name = data.get("pushName", "WhatsApp User")
        message_id = key.get("id", "")
        
        # Extract content & type
        message_type = data.get("messageType", "conversation")
        content = ""
        media_bytes = None
        filename = None
        mime_type = None

        if message_type == "conversation":
            content = message.get("conversation", "")
            media_type = "text"
            
        elif message_type == "extendedTextMessage":
            content = message.get("extendedTextMessage", {}).get("text", "")
            media_type = "text"
            
        elif message_type == "audioMessage":
            media_type = "audio"
            audio_msg = message.get("audioMessage", {})
            mime_type = audio_msg.get("mimetype", "audio/ogg")
            filename = f"audio_{message_id}.ogg"
            media_bytes = await download_evolution_media(data, message_id)
            
        elif message_type == "imageMessage":
            media_type = "image"
            img_msg = message.get("imageMessage", {})
            content = img_msg.get("caption", "")
            mime_type = img_msg.get("mimetype", "image/jpeg")
            filename = f"image_{message_id}.jpg"
            media_bytes = await download_evolution_media(data, message_id)
            
        elif message_type == "documentMessage":
            media_type = "document"
            doc_msg = message.get("documentMessage", {})
            content = doc_msg.get("caption", "")
            mime_type = doc_msg.get("mimetype", "application/pdf")
            filename = doc_msg.get("fileName", f"doc_{message_id}.pdf")
            media_bytes = await download_evolution_media(data, message_id)
            
        else:
            media_type = "text"
            content = "[Unsupported media or message format]"

        # Hand off to conversation workflow manager
        result = ConversationFlow.handle_message(
            db=db,
            from_number=from_number,
            sender_name=sender_name,
            message_id=message_id,
            content=content,
            media_type=media_type,
            media_bytes=media_bytes,
            filename=filename,
            mime_type=mime_type
        )
        return {"status": "success", "flow_result": result}

        
    except Exception as e:
        logger.error(f"Error parsing Evolution webhook: {e}", exc_info=True)
        return {"status": "error", "message": str(e)}

@router.get("/webhook/meta")
def verify_meta_webhook(
    hub_mode: str = Query(None, alias="hub.mode"),
    hub_verify_token: str = Query(None, alias="hub.verify_token"),
    hub_challenge: str = Query(None, alias="hub.challenge")
) -> Any:
    """
    Standard Meta API webhook verification GET route handler.
    """
    if hub_mode == "subscribe" and hub_verify_token == settings.META_VERIFY_TOKEN:
        logger.info("Meta Webhook Verification successful.")
        from fastapi.responses import Response
        return Response(content=hub_challenge, media_type="text/plain")
        
    logger.warning("Meta Webhook Verification failed.")
    raise HTTPException(status_code=403, detail="Verification token mismatch")

@router.post("/webhook/meta")
async def meta_webhook(
    request: Request,
    db: Session = Depends(get_db)
) -> Any:
    """
    Webhook handler for Meta WhatsApp Cloud API events.
    """
    try:
        payload = await request.json()
        logger.info("Meta Webhook received event.")
        
        # Validate structure
        entries = payload.get("entry", [])
        for entry in entries:
            changes = entry.get("changes", [])
            for change in changes:
                value = change.get("value", {})
                messages = value.get("messages", [])
                contacts = value.get("contacts", [])
                
                # Fetch contact name
                sender_name = "WhatsApp User"
                if contacts:
                    sender_name = contacts[0].get("profile", {}).get("name", "WhatsApp User")
                
                for msg in messages:
                    from_number = msg.get("from", "")
                    message_id = msg.get("id", "")
                    msg_type = msg.get("type", "text")
                    
                    content = ""
                    media_type = "text"
                    media_bytes = None
                    filename = None
                    mime_type = None

                    if msg_type == "text":
                        content = msg.get("text", {}).get("body", "")
                        media_type = "text"
                        
                    elif msg_type == "audio":
                        media_type = "audio"
                        audio_info = msg.get("audio", {})
                        media_id = audio_info.get("id")
                        mime_type = audio_info.get("mime_type", "audio/ogg")
                        filename = f"audio_{message_id}.ogg"
                        media_bytes = await download_meta_media(media_id)
                        
                    elif msg_type == "image":
                        media_type = "image"
                        img_info = msg.get("image", {})
                        media_id = img_info.get("id")
                        content = img_info.get("caption", "")
                        mime_type = img_info.get("mime_type", "image/jpeg")
                        filename = f"image_{message_id}.jpg"
                        media_bytes = await download_meta_media(media_id)
                        
                    elif msg_type == "document":
                        media_type = "document"
                        doc_info = msg.get("document", {})
                        media_id = doc_info.get("id")
                        content = doc_info.get("caption", "")
                        filename = doc_info.get("filename", f"doc_{message_id}.pdf")
                        mime_type = doc_info.get("mime_type", "application/pdf")
                        media_bytes = await download_meta_media(media_id)
                        
                    else:
                        content = "[Unsupported Meta media type]"

                    # Process in Conversation Flow
                    ConversationFlow.handle_message(
                        db=db,
                        from_number=from_number,
                        sender_name=sender_name,
                        message_id=message_id,
                        content=content,
                        media_type=media_type,
                        media_bytes=media_bytes,
                        filename=filename,
                        mime_type=mime_type
                    )
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Error parsing Meta webhook: {e}", exc_info=True)
        return {"status": "error", "message": str(e)}

# Helper methods to download media from Evolution API & Meta API
async def download_evolution_media(data: dict, message_id: str) -> Optional[bytes]:
    """
    Downloads raw media file binary content from Evolution API if running live.
    """
    # Check if mock
    is_mock = not settings.EVOLUTION_API_URL or "mock" in settings.EVOLUTION_API_URL
    if is_mock:
        return b"mock_evolution_audio_or_image_binary_data"

    try:
        # In Evolution API, we can fetch media base64 or download it via specific endpoints
        url = f"{settings.EVOLUTION_API_URL}/chat/getBase64FromMediaMessage/{settings.EVOLUTION_INSTANCE_NAME}"
        payload = {"message": {"key": data.get("key"), "message": data.get("message")}}
        headers = {"apikey": settings.EVOLUTION_API_TOKEN, "Content-Type": "application/json"}
        
        async with httpx.AsyncClient() as client:
            res = await client.post(url, headers=headers, json=payload, timeout=15.0)
            if res.status_code == 200:
                import base64
                base64_data = res.json().get("base64", "")
                if base64_data:
                    # Strip headers if present (e.g. data:image/jpeg;base64,...)
                    if "," in base64_data:
                        base64_data = base64_data.split(",")[1]
                    return base64.b64decode(base64_data)
        return None
    except Exception as e:
        logger.error(f"Failed to download Evolution media: {e}")
        return None

async def download_meta_media(media_id: str) -> Optional[bytes]:
    """
    Downloads raw media file binary content from Meta Graph API using the media ID.
    """
    is_mock = not settings.META_ACCESS_TOKEN or "mock" in settings.META_ACCESS_TOKEN
    if is_mock or not media_id:
        return b"mock_meta_audio_or_image_binary_data"

    try:
        headers = {"Authorization": f"Bearer {settings.META_ACCESS_TOKEN}"}
        # 1. Fetch media URL
        url = f"{settings.META_API_URL}/{media_id}"
        async with httpx.AsyncClient() as client:
            res = await client.get(url, headers=headers, timeout=10.0)
            if res.status_code != 200:
                return None
            download_url = res.json().get("url")
            if not download_url:
                return None
                
            # 2. Download raw bytes from URL
            media_res = await client.get(download_url, headers=headers, timeout=15.0)
            if media_res.status_code == 200:
                return media_res.content
        return None
    except Exception as e:
        logger.error(f"Failed to download Meta media: {e}")
        return None
