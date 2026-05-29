from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime
from datetime import datetime, timezone

from app.db.base import Base

class ChatHistory(Base):
    __tablename__ = "chat_history"
    
    id = Column(Integer, primary_key=True, index=True)
    
    chatbot_id = Column(
        Integer,
        ForeignKey("chatbots.id")
    )
    
    question = Column(Text, nullable=False)
    
    answer = Column(Text, nullable=False)
    
    created_at = Column(
        DateTime,
        default=datetime.now(timezone.utc)
    )