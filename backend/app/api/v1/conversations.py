from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.user import User
from app.schemas.conversation import ConversationResponse, ConversationUpdate
from app.schemas.message import MessageResponse, MessageCreate
from app.auth.dependencies import get_agent, get_current_user
from app.whatsapp.manager import get_whatsapp_provider

router = APIRouter()

@router.get("/")
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent),
    status_filter: str = None,
    skip: int = 0,
    limit: int = 50
) -> Any:
    """
    List all active chats. Access limited to support agents, admins, and super admins.
    """
    query = db.query(Conversation)
    if status_filter:
        query = query.filter(Conversation.status == status_filter)
    else:
        query = query.filter(Conversation.status.in_(["open", "pending", "escalated"]))
        
    conversations = query.order_by(Conversation.last_message_at.desc()).offset(skip).limit(limit).all()
    
    # Format according to frontend schema (UserResponse and MessageResponse serialization)
    formatted = []
    for conv in conversations:
        # Load messages count or recent messages
        messages = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.timestamp.asc()).all()
        formatted.append(conv.to_dict())
    return formatted

@router.get("/{conversation_id}/messages")
def get_conversation_messages(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Fetch all message histories inside a conversation.
    """
    conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_444_NOT_FOUND,
            detail="Conversation not found",
        )
    
    messages = db.query(Message).filter(Message.conversation_id == conversation_id).order_by(Message.timestamp.asc()).all()
    return [msg.to_dict() for msg in messages]

@router.post("/{conversation_id}/messages")
def send_manual_message(
    conversation_id: str,
    message_in: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Send a manual response to a customer from a support agent via WhatsApp.
    """
    conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_444_NOT_FOUND,
            detail="Conversation not found",
        )
        
    recipient = db.query(User).filter(User.id == conversation.customer_id).first()
    if not recipient or not recipient.phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Customer has no valid phone number registered.",
        )

    # 1. Send via active WhatsApp provider
    whatsapp = get_whatsapp_provider()
    res = whatsapp.send_message(recipient.phone, message_in.content)
    
    # 2. Log message to Database
    msg = Message(
        conversation_id=conversation.id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        content=message_in.content,
        type="text",
        is_bot=False,
        is_customer=False,
        status="sent"
    )
    db.add(msg)
    
    # 3. Update conversation last message status
    conversation.last_message = message_in.content
    conversation.last_message_at = msg.timestamp
    # Clear unread count since agent has responded
    conversation.unread_count = 0
    
    db.commit()
    db.refresh(msg)
    return msg.to_dict()

@router.post("/{conversation_id}/assign")
def assign_conversation(
    conversation_id: str,
    agent_id: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Assign a conversation to a support agent.
    If agent_id is not provided, assigns to the current logged-in user.
    """
    conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_444_NOT_FOUND,
            detail="Conversation not found",
        )
        
    target_agent_id = agent_id or current_user.id
    agent = db.query(User).filter(User.id == target_agent_id, User.role.in_(["support_agent", "admin", "super_admin"])).first()
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Target assignee is not a valid support agent.",
        )
        
    conversation.agent_id = agent.id
    conversation.status = "escalated"  # Mark as escalated to bypass AI replies
    
    # Add system alert log message
    msg = Message(
        conversation_id=conversation.id,
        sender_name="System",
        content=f"Conversation assigned to support agent: {agent.name}",
        type="system",
        is_bot=False,
        is_customer=False,
        status="read"
    )
    db.add(msg)
    db.commit()
    
    return {"message": f"Successfully assigned to {agent.name}", "conversation": conversation.to_dict()}

@router.post("/{conversation_id}/resolve")
def resolve_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_agent)
) -> Any:
    """
    Resolve a conversation. Updates status and adds system log.
    """
    conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_444_NOT_FOUND,
            detail="Conversation not found",
        )
        
    conversation.status = "resolved"
    
    msg = Message(
        conversation_id=conversation.id,
        sender_name="System",
        content="Conversation marked as resolved.",
        type="system",
        is_bot=False,
        is_customer=False,
        status="read"
    )
    db.add(msg)
    db.commit()
    
    return {"message": "Conversation marked as resolved.", "conversation": conversation.to_dict()}
