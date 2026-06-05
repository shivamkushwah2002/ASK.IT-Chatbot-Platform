from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import os
import shutil

from app.api.deps import get_current_user, get_db
from app.db.models.chatbot import Chatbot
from app.db.models.document import Document
from app.db.models.chat_history import ChatHistory
from app.db.models.chat_analytics import ChatAnalytics
from app.schemas.chatbot import ChatbotCreate, ChatbotUpdate

router = APIRouter()


@router.get("/")
def get_chatbot(
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Return the authenticated user's chatbot, or null if none exists."""
    chatbot = db.query(Chatbot).filter(Chatbot.user_id == user.id).first()
    return chatbot


@router.post("/")
def create_chatbot(
    payload: ChatbotCreate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a chatbot for the user. Enforces limit of only one chatbot."""
    existing = (
        db.query(Chatbot)
        .filter(Chatbot.user_id == user.id)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="currently user can create only one chatbot"
        )

    chatbot = Chatbot(
        user_id=user.id,
        name=payload.name,
        description=payload.description,
        domain=payload.domain,
        system_prompt=payload.system_prompt,
        temperature=payload.temperature
    )

    db.add(chatbot)
    db.commit()
    db.refresh(chatbot)

    return chatbot


@router.patch("/{chatbot_id}")
def update_chatbot(
    chatbot_id: int,
    payload: ChatbotUpdate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an existing chatbot's name and description."""
    chatbot = (
        db.query(Chatbot)
        .filter(Chatbot.id == chatbot_id, Chatbot.user_id == user.id)
        .first()
    )

    if not chatbot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chatbot not found"
        )

    if payload.name is not None:
        chatbot.name = payload.name
    if payload.description is not None:
        chatbot.description = payload.description
    if payload.domain is not None:
        chatbot.domain = payload.domain
    if payload.system_prompt is not None:
        chatbot.system_prompt = payload.system_prompt
    if payload.temperature is not None:
        chatbot.temperature = payload.temperature

    db.commit()
    db.refresh(chatbot)

    return chatbot


@router.delete("/{chatbot_id}")
def delete_chatbot(
    chatbot_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Completely delete a chatbot:
    1. Delete all document files from disk
    2. Cascade delete all DB records (Documents, ChatHistory, ChatAnalytics, Chatbot)
    3. Wipe the FAISS vector store directory
    """
    chatbot = (
        db.query(Chatbot)
        .filter(Chatbot.id == chatbot_id, Chatbot.user_id == user.id)
        .first()
    )

    if not chatbot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chatbot not found"
        )

    # 1. Get and delete all document files from disk
    documents = db.query(Document).filter(Document.chatbot_id == chatbot_id).all()
    for doc in documents:
        if doc.filepath and os.path.exists(doc.filepath):
            try:
                os.remove(doc.filepath)
            except Exception:
                pass

    # 2. Cascade delete database records
    db.query(Document).filter(Document.chatbot_id == chatbot_id).delete()
    db.query(ChatHistory).filter(ChatHistory.chatbot_id == chatbot_id).delete()
    db.query(ChatAnalytics).filter(ChatAnalytics.chatbot_id == chatbot_id).delete()
    db.delete(chatbot)
    db.commit()

    # 3. Wipe the FAISS vector store directory
    save_path = f"vectorstores/chatbot_{chatbot_id}"
    if os.path.exists(save_path):
        try:
            shutil.rmtree(save_path)
        except Exception:
            pass

    return {"message": "Chatbot deleted successfully"}