from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import (
    get_db,
    get_current_user
)

from app.schemas.chat import ChatRequest

from app.services.rag_service import ask_question

from app.db.models.chat_history import ChatHistory
from app.db.models.chatbot import Chatbot

router = APIRouter()


@router.post("/")
def chat(
    payload: ChatRequest,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Dashboard test endpoint — runs the full RAG pipeline but does NOT
    save anything to ChatHistory or ChatAnalytics.
    Use POST /public/chat/{chatbot_id} for real end-user conversations.
    """

    # Verify chatbot ownership
    chatbot = (
        db.query(Chatbot)
        .filter(
            Chatbot.id == payload.chatbot_id,
            Chatbot.user_id == user.id
        )
        .first()
    )

    if not chatbot:
        return {
            "error": "Chatbot not found"
        }

    response = ask_question(
        question=payload.question,
        chatbot_id=payload.chatbot_id,
        db=db,
        session_id=payload.session_id,
        store=False  # test mode — no history or analytics stored
    )

    response["mode"] = "test"
    return response


@router.get("/history/{chatbot_id}")
def get_chat_history(
    chatbot_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get chatbot chat history
    """

    chatbot = (
        db.query(Chatbot)
        .filter(
            Chatbot.id == chatbot_id,
            Chatbot.user_id == user.id
        )
        .first()
    )

    if not chatbot:
        return {
            "error": "Chatbot not found"
        }

    chats = (
        db.query(ChatHistory)
        .filter(
            ChatHistory.chatbot_id == chatbot_id
        )
        .order_by(
            ChatHistory.created_at.desc()
        )
        .all()
    )

    return chats