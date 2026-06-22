import logging
import os
import uuid
from datetime import datetime
import httpx
from sqlalchemy.orm import Session
from app.config.settings import settings
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.ticket import Ticket
from app.models.appointment import Appointment
from app.models.document import Document
from app.models.log import AuditLog
from app.whatsapp.manager import get_whatsapp_provider
from app.rag.engine import RAGEngine
from app.ai.manager import get_provider
from app.services.email import EmailService
from app.services.prompt import PromptService
from app.auth.security import get_password_hash
from app.rag.qdrant import qdrant_helper

logger = logging.getLogger(__name__)

class ConversationFlow:
    @staticmethod
    def handle_message(
        db: Session,
        from_number: str,
        sender_name: str,
        message_id: str,
        content: str = None,
        media_type: str = "text",
        media_bytes: bytes = None,
        filename: str = None,
        mime_type: str = None
    ) -> str:
        """
        Processes an incoming WhatsApp message, manages the conversational state machine,
        downloads/processes media (speech-to-text, vision, doc chunk indexing), loads memory,
        triggers RAG, handles handoffs, and sends replies.
        """
        content = content or ""
        
        # 1. Resolve or Create User (Customer)
        user = db.query(User).filter((User.phone == from_number) | (User.email == f"{from_number}@whatsapp.com")).first()
        if not user:
            logger.info(f"Flow: Creating customer user for number: {from_number}")
            user = User(
                name=sender_name or f"WhatsApp User {from_number[-4:]}",
                email=f"{from_number}@whatsapp.com",
                phone=from_number,
                role="customer",
                hashed_password=get_password_hash("WhatsAppCustomer123!"),
                status="active"
            )
            db.add(user)
            db.commit()
            db.refresh(user)

        # 2. Resolve or Create Active Conversation
        conversation = db.query(Conversation).filter(
            Conversation.customer_id == user.id,
            Conversation.channel == "whatsapp",
            Conversation.status.in_(["open", "pending", "escalated"])
        ).first()

        if not conversation:
            logger.info(f"Flow: Creating new conversation for customer: {user.name}")
            conversation = Conversation(
                customer_id=user.id,
                channel="whatsapp",
                status="open"
            )
            db.add(conversation)
            db.commit()
            db.refresh(conversation)

        # 3. Save incoming message to DB
        incoming_db_message = Message(
            conversation_id=conversation.id,
            sender_id=user.id,
            sender_name=user.name,
            content=content if media_type == "text" else f"[{media_type.upper()} MEDIA MESSAGE]",
            type=media_type,
            is_bot=False,
            is_customer=True,
            status="read"
        )
        db.add(incoming_db_message)
        db.commit()

        # Update last active timestamp for customer
        user.last_active = datetime.utcnow()
        db.commit()

        # 4. Handle STATEFUL ESCALATION HANDOFF
        whatsapp = get_whatsapp_provider()

        if conversation.status == "escalated" and not conversation.handoff_state:
            # Human agent is in control. Do not reply.
            logger.info(f"Flow: Conversation {conversation.id} is managed by human agent. AI response bypassed.")
            conversation.last_message = content or f"Received {media_type}"
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "agent_in_control"

        elif conversation.handoff_state:
            logger.info(f"Flow: Processing handoff collection. State: {conversation.handoff_state}")
            reply_text = ""
            
            if conversation.handoff_state == "collecting_reason":
                conversation.handoff_reason = content
                conversation.handoff_state = "collecting_date"
                
                # Fetch appointment prompt
                appt_prompt = PromptService.get_prompt(db, "appointment_prompt")
                reply_text = (
                    f"Thank you. {appt_prompt}\n\n"
                    "Please provide your preferred date for an appointment (in YYYY-MM-DD format), or type 'skip' if you don't need a meeting slot."
                )
                
            elif conversation.handoff_state == "collecting_date":
                val = content.strip().lower()
                if val == "skip" or val == "'skip'":
                    # Skip meeting, jump to Ticket creation
                    reply_text = (
                        "Understood! I have bypassed scheduling and generated a support ticket for you. "
                        "A human agent will contact you shortly."
                    )
                    
                    # Create ticket
                    ticket = Ticket(
                        title=f"WhatsApp Help: {conversation.handoff_reason[:40]}",
                        description=conversation.handoff_reason,
                        customer_id=user.id,
                        status="open",
                        priority="high",
                        category="Human Support"
                    )
                    db.add(ticket)
                    db.commit()
                    
                    # Notify team
                    EmailService.send_ticket_notification(ticket.id, ticket.title, user.name)
                    ConversationFlow.trigger_n8n(ticket=ticket)
                    
                    # Finalize escalation
                    conversation.handoff_state = None
                    conversation.status = "escalated"
                else:
                    try:
                        datetime.strptime(val, "%Y-%m-%d")
                        conversation.handoff_date = val
                        conversation.handoff_state = "collecting_time"
                        reply_text = "Got the date. What time would you prefer? (Please use HH:MM format, e.g. 14:30)"
                    except ValueError:
                        reply_text = "I couldn't parse that date. Please respond with a valid date in YYYY-MM-DD format (or type 'skip')."

            elif conversation.handoff_state == "collecting_time":
                time_val = content.strip()
                if len(time_val) == 5 and ":" in time_val:
                    conversation.handoff_time = time_val
                    
                    # Create ticket & appointment
                    ticket = Ticket(
                        title=f"WhatsApp Help: {conversation.handoff_reason[:40]}",
                        description=conversation.handoff_reason,
                        customer_id=user.id,
                        status="open",
                        priority="high",
                        category="Human Support"
                    )
                    db.add(ticket)
                    
                    appointment = Appointment(
                        title=f"Consultation: {conversation.handoff_reason[:30]}",
                        customer_id=user.id,
                        date=conversation.handoff_date,
                        time=time_val,
                        duration=30,
                        status="scheduled",
                        type="Virtual",
                        notes=f"Created via WhatsApp bot. Associated Ticket ID: {ticket.id}"
                    )
                    db.add(appointment)
                    db.commit()
                    
                    reply_text = (
                        f"Perfect! I have generated Support Ticket {ticket.id} and scheduled a consultation "
                        f"for you on {conversation.handoff_date} at {time_val}.\n\n"
                        f"A team member will reach out shortly. Talk to you soon!"
                    )
                    
                    # Notify
                    EmailService.send_ticket_notification(ticket.id, ticket.title, user.name)
                    EmailService.send_appointment_notification(appointment.id, appointment.title, appointment.date, appointment.time, user.name)
                    ConversationFlow.trigger_n8n(ticket=ticket, appointment=appointment)
                    
                    # Finalize escalation
                    conversation.handoff_state = None
                    conversation.status = "escalated"
                else:
                    reply_text = "Please enter a valid time in HH:MM format (24-hour, e.g. 09:00 or 15:30)."

            # Send WhatsApp and save bot reply
            whatsapp.send_message(from_number, reply_text)
            bot_msg = Message(
                conversation_id=conversation.id,
                sender_name="AI Assistant",
                content=reply_text,
                type="text",
                is_bot=True,
                is_customer=False,
                status="sent"
            )
            db.add(bot_msg)
            
            conversation.last_message = reply_text
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "handoff_collecting"

        # 5. Process MULTIMODAL MEDIA or Standard Text
        from app.services.ai_safety_engine import AISafetyEngine
        
        # File Security Upload scan
        if media_type in ["audio", "image", "document"] and media_bytes:
            is_valid_file, file_err = AISafetyEngine.validate_file_upload(filename or f"media.{media_type}", media_bytes, mime_type or "")
            if not is_valid_file:
                AISafetyEngine.log_security_event(db, user.id, "Unauthorized Access", "High", f"Blocked file upload: {file_err}")
                reply_text = "Prohibited file format detected. Upload rejected."
                whatsapp.send_message(from_number, reply_text)
                bot_msg = Message(
                    conversation_id=conversation.id,
                    sender_name="AI Assistant",
                    content=reply_text,
                    type="text",
                    is_bot=True,
                    is_customer=False,
                    status="sent"
                )
                db.add(bot_msg)
                conversation.last_message = reply_text
                conversation.last_message_at = datetime.utcnow()
                db.commit()
                return "responded"

        user_query = content
        
        # Audio note handling
        if media_type == "audio" and media_bytes:
            logger.info("Flow: Processing speech to text for audio message.")
            try:
                ai = get_provider()
                user_query = ai.speech_to_text(media_bytes, filename or "voice.ogg")
                logger.info(f"Flow: Transcribed audio text: '{user_query}'")
                incoming_db_message.content = f"[Voice Note Transcription]: {user_query}"
                db.commit()
            except Exception as e:
                logger.error(f"Flow: Audio transcription failed: {e}")
                user_query = "[Audio Transcription Failed]"

        # Image message handling
        elif media_type == "image" and media_bytes:
            logger.info("Flow: Processing vision analysis for image message.")
            try:
                ai = get_provider()
                vision_prompt = (
                    "Inspect this image in detail. Extract any readable text (OCR) and describe "
                    "what the image contains. Return a brief summary of the contents and text."
                )
                vision_desc = ai.vision(media_bytes, vision_prompt, mime_type or "image/jpeg")
                logger.info(f"Flow: Image vision description: '{vision_desc}'")
                user_query = f"[Uploaded Image Context: {vision_desc}] {content}"
                incoming_db_message.content = f"[Image Upload]: {content} (Analysis: {vision_desc})"
                db.commit()
            except Exception as e:
                logger.error(f"Flow: Image vision analysis failed: {e}")
                user_query = f"[Image Vision Failed] {content}"

        # Document question handling
        elif media_type == "document" and media_bytes:
            logger.info(f"Flow: Processing document question indexing for file {filename}")
            try:
                import tempfile
                file_ext = filename.split(".")[-1].lower() if filename and "." in filename else "pdf"
                if file_ext not in ["pdf", "doc", "docx", "xls", "xlsx", "csv", "txt"]:
                    file_ext = "pdf"
                
                with tempfile.NamedTemporaryFile(suffix=f".{file_ext}", delete=False) as temp_file:
                    temp_file.write(media_bytes)
                    temp_path = temp_file.name
                
                from app.rag.document_processor import extract_text_from_file, chunk_text
                from app.embeddings.provider import get_embedding
                
                text = extract_text_from_file(temp_path, file_ext)
                chunks = chunk_text(text)
                
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                
                if chunks:
                    logger.info(f"Flow: Extracted {len(chunks)} chunks from customer document.")
                    sample_vector = get_embedding("test")
                    vector_size = len(sample_vector)
                    
                    qdrant_helper.init_collection(vector_size=vector_size)
                    
                    upsert_payloads = []
                    doc_id = f"cust_doc_{uuid.uuid4().hex[:8]}"
                    db_doc = Document(
                        id=doc_id,
                        name=filename or "Customer Uploaded Document",
                        type=file_ext,
                        category="CustomerUpload",
                        version="1.0",
                        status="indexed",
                        uploaded_by=user.name,
                        size=f"{len(media_bytes)/1024:.1f} KB",
                        chunks=len(chunks),
                        folder="uploads",
                        file_path=""
                    )
                    db.add(db_doc)
                    db.commit()
                    
                    for idx, chunk_content in enumerate(chunks):
                        chk_id = f"chk_{uuid.uuid4().hex[:12]}"
                        vector = get_embedding(chunk_content)
                        upsert_payloads.append({
                            "id": chk_id,
                            "vector": vector,
                            "payload": {
                                "document_id": doc_id,
                                "document_name": filename or "Customer Uploaded Document",
                                "chunk_index": idx,
                                "text": chunk_content,
                                "conversation_id": conversation.id,
                                "is_user_uploaded": True
                            }
                        })
                    
                    qdrant_helper.upsert_chunks(upsert_payloads)
                    logger.info(f"Flow: Indexed customer doc chunks scoped to conversation {conversation.id}.")
                    user_query = f"[Customer uploaded document: {filename or 'Document'} is indexed. Answer user questions about this document.] {content}"
                    incoming_db_message.content = f"[Document Upload]: {filename or 'Document'} (Chunks indexed: {len(chunks)})"
                    db.commit()
                else:
                    user_query = f"[Document parsed but was empty] {content}"
            except Exception as e:
                logger.error(f"Flow: Customer document processing failed: {e}")
                user_query = f"[Document Processing Failed] {content}"

        # Ingress Compliance Validation Gate
        is_valid_ingress, ingress_msg, ingress_metadata = AISafetyEngine.evaluate_ingress(db, user.id, user_query)
        if not is_valid_ingress:
            whatsapp.send_message(from_number, ingress_msg)
            bot_msg = Message(
                conversation_id=conversation.id,
                sender_name="AI Assistant",
                content=ingress_msg,
                type="text",
                is_bot=True,
                is_customer=False,
                status="sent"
            )
            db.add(bot_msg)
            conversation.last_message = ingress_msg
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "responded"

        intent = ingress_metadata.get("intent", "Unknown")

        # Handle Human Support / Escalation requests immediately (bypass retrieval confidence checks)
        if intent in ["Human Support", "Escalation Request"]:
            logger.info(f"Flow: Transitioning conversation to handoff collection for intent: {intent}")
            conversation.status = "pending"
            conversation.handoff_state = "collecting_reason"
            db.commit()
            
            reply_text = (
                "Sure, I can help connect you with a human agent. Before I do, could you please describe "
                "the reason for your request?"
            )
            whatsapp.send_message(from_number, reply_text)
            
            bot_msg = Message(
                conversation_id=conversation.id,
                sender_name="AI Assistant",
                content=reply_text,
                type="text",
                is_bot=True,
                is_customer=False,
                status="sent"
            )
            db.add(bot_msg)
            conversation.last_message = reply_text
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "responded"

        # 6. Load Conversation Memory (last 10 messages)
        past_messages = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.timestamp.desc()).limit(10).all()
        past_messages.reverse()
        
        chat_history = ""
        for msg in past_messages:
            if msg.id == incoming_db_message.id:
                continue
            role_name = "User" if msg.is_customer else "Assistant"
            chat_history += f"{role_name}: {msg.content}\n"

        # 7. Qdrant Retrieval
        try:
            from app.embeddings.provider import get_embedding
            query_vector = get_embedding(user_query)
            hits = qdrant_helper.search_chunks(
                query_vector=query_vector,
                limit=4,
                conversation_id=conversation.id
            )
        except Exception as e:
            logger.error(f"Flow: Failed to query vector store: {e}")
            hits = []

        # 8. Retrieval Confidence Assessment
        confidence_status, max_score = AISafetyEngine.evaluate_retrieval_confidence(db, user.id, hits)
        if confidence_status == "rejected_low_confidence":
            AISafetyEngine.trigger_human_escalation(db, user.id, from_number, f"Low retrieval similarity: {max_score:.4f}")
            reply_text = "I could not find verified information in company documents. Please contact support for assistance."
            whatsapp.send_message(from_number, reply_text)
            bot_msg = Message(
                conversation_id=conversation.id,
                sender_name="AI Assistant",
                content=reply_text,
                type="text",
                is_bot=True,
                is_customer=False,
                status="sent"
            )
            db.add(bot_msg)
            conversation.last_message = reply_text
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "responded"

        context_blocks = []
        for i, hit in enumerate(hits):
            payload = hit.get("payload", {})
            doc_name = payload.get("document_name", "Unknown Document")
            chunk_text = payload.get("text", "")
            context_blocks.append(f"[Document {i+1}: {doc_name}]\n{chunk_text}")

        context_str = "\n\n".join(context_blocks)
        db_system_prompt = PromptService.get_prompt(db, "system_prompt")
        
        history_block = f"Recent Conversation History:\n====\n{chat_history}====\n\n" if chat_history else ""
        prompt = (
            f"{history_block}"
            f"Context information from company documents:\n====\n{context_str}\n====\n\n"
            f"User Question: {user_query}\n\n"
            f"Answer the User Question using only the verified facts provided in the context above. "
            f"Never make up or invent information. If the context does not contain the answer, politely state "
            f"that verified information could not be found.\n\n"
            f"At the very end of your response, output a single JSON block on a new line indicating your confidence: "
            f'{{"answer_confidence": float, "hallucinated": bool}}'
        )

        # 9. LLM Generation via Fallback Chain
        try:
            generated_response = AISafetyEngine.generate_response_with_fallback(prompt, db_system_prompt)
        except Exception as e:
            logger.error(f"Flow: AI Provider chain failed: {e}")
            AISafetyEngine.trigger_human_escalation(db, user.id, from_number, "All AI Providers outage failover")
            reply_text = "I apologize, but I encountered an error while processing your request. Please try again."
            whatsapp.send_message(from_number, reply_text)
            bot_msg = Message(
                conversation_id=conversation.id,
                sender_name="AI Assistant",
                content=reply_text,
                type="text",
                is_bot=True,
                is_customer=False,
                status="sent"
            )
            db.add(bot_msg)
            conversation.last_message = reply_text
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "responded"

        answer = generated_response.strip()
        if "{" in answer and "}" in answer:
            try:
                start_idx = answer.rfind("{")
                end_idx = answer.rfind("}") + 1
                answer = answer[:start_idx].strip()
            except Exception:
                pass

        # 10. Egress Validation Gate
        is_valid_egress, final_answer = AISafetyEngine.validate_egress(db, user.id, answer, context_blocks)
        if not is_valid_egress:
            AISafetyEngine.trigger_human_escalation(db, user.id, from_number, "Egress validation failed: possible hallucination or leak.")
            reply_text = "I could not find verified information in company documents. Please contact support for assistance."
            whatsapp.send_message(from_number, reply_text)
            bot_msg = Message(
                conversation_id=conversation.id,
                sender_name="AI Assistant",
                content=reply_text,
                type="text",
                is_bot=True,
                is_customer=False,
                status="sent"
            )
            db.add(bot_msg)
            conversation.last_message = reply_text
            conversation.last_message_at = datetime.utcnow()
            db.commit()
            return "responded"

        if confidence_status == "approved_with_disclaimer":
            final_answer += "\n\n*Disclaimer: This information is fetched from general company docs. Contact support for confirmation.*"

        # Send WhatsApp response
        whatsapp.send_message(from_number, final_answer)
        
        bot_msg = Message(
            conversation_id=conversation.id,
            sender_name="AI Assistant",
            content=final_answer,
            type="text",
            is_bot=True,
            is_customer=False,
            status="sent"
        )
        db.add(bot_msg)
        
        conversation.last_message = final_answer
        conversation.last_message_at = datetime.utcnow()
        db.commit()

        # Log AI action in Audit Logs
        audit = AuditLog(
            user="AI Assistant",
            action="Responded to WhatsApp Message",
            resource=f"Conversation {conversation.id}",
            details=f"Intent: {intent}, Score: {max_score:.4f}",
            category="ai"
        )
        db.add(audit)
        db.commit()

        return "responded"

    @staticmethod
    def trigger_n8n(ticket: Ticket = None, appointment: Appointment = None):
        """
        Fire an HTTP POST request to the n8n workflow.
        """
        if not settings.N8N_WEBHOOK_URL or "localhost" in settings.N8N_WEBHOOK_URL and settings.ENV == "production":
            logger.info("[Mock n8n] Webhook trigger bypassed. No active N8N_WEBHOOK_URL configured.")
            return

        payload = {"timestamp": datetime.utcnow().isoformat()}
        if ticket:
            payload["ticket"] = {
                "id": ticket.id,
                "title": ticket.title,
                "description": ticket.description,
                "priority": ticket.priority,
                "status": ticket.status
            }
        if appointment:
            payload["appointment"] = {
                "id": appointment.id,
                "title": appointment.title,
                "date": appointment.date,
                "time": appointment.time,
                "status": appointment.status
            }

        try:
            with httpx.Client() as client:
                client.post(settings.N8N_WEBHOOK_URL, json=payload, timeout=2.0)
            logger.info("Triggered n8n workflow webhook successfully.")
        except Exception as e:
            logger.error(f"Failed to trigger n8n webhook: {e}")
