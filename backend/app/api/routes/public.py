"""
Public (unauthenticated) chat endpoint for deployed end users.

This is the ONLY endpoint that stores ChatHistory and ChatAnalytics.
The platform owner's dashboard uses POST /chat/ (store=False) for testing.
"""

from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.models.chatbot import Chatbot
from app.schemas.chat import PublicChatRequest
from app.services.rag_service import ask_question, stream_ask_question

router = APIRouter()


@router.post("/chat/{chatbot_id}")
def public_chat(
    chatbot_id: int,
    payload: PublicChatRequest,
    db: Session = Depends(get_db)
):
    """
    End-user chat endpoint. No authentication required.

    - Called by deployed widgets / embedded chatbots on external websites.
    - Stores every conversation in ChatHistory and ChatAnalytics.
    - chatbot_id in the URL path acts as the public access key.
    """

    # Verify the chatbot exists (no ownership check — it's public)
    chatbot = db.query(Chatbot).filter(Chatbot.id == chatbot_id).first()

    if not chatbot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chatbot not found"
        )

    # Return the stream with store=True to persist history + analytics
    return StreamingResponse(
        stream_ask_question(
            question=payload.question,
            chatbot_id=chatbot_id,
            db=db,
            session_id=payload.session_id,
            store=True  # live mode — always persist
        ),
        media_type="text/event-stream"
    )

