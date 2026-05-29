from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.db.models.chat_analytics import ChatAnalytics
from app.db.models.chatbot import Chatbot

router = APIRouter()


@router.get("/{chatbot_id}")
def get_chat_analytics(
    chatbot_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    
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

    analytics = (
        db.query(ChatAnalytics)
        .filter(ChatAnalytics.chatbot_id == chatbot_id)
        .order_by(ChatAnalytics.created_at.desc())
        .all()
    )

    return analytics