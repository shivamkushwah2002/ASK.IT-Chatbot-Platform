from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import (
    get_db,
    get_current_user
)

from app.schemas.chat import ChatRequest

from app.services.rag_service import ask_question, stream_ask_question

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
    Dashboard test endpoint — streams RAG answer via SSE, but does NOT
    save anything to ChatHistory or ChatAnalytics.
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
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chatbot not found"
        )

    # Return the stream
    return StreamingResponse(
        stream_ask_question(
            question=payload.question,
            chatbot_id=payload.chatbot_id,
            db=db,
            session_id=payload.session_id,
            store=False,  # test mode — no DB writes
            system_prompt=payload.system_prompt,
            temperature=payload.temperature
        ),
        media_type="text/event-stream"
    )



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