from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.db.models.chatbot import Chatbot

router = APIRouter()

@router.post("/")
def create_chatbot(
    payload: dict,
    user=Depends(get_current_user),
    db: Session=Depends(get_db)
):
    existing = (
        db.query(Chatbot)
        .filter(Chatbot.user_id == user.id)
        .first()
    )
    
    if existing:
        return existing
    
    chatbot = Chatbot(
        user_id=user.id,
        name=payload.get("name", "My Chatbot"),
        description=payload.get("description","")
    )
    
    db.add(chatbot)
    db.commit()
    db.refresh(chatbot)
    
    return chatbot