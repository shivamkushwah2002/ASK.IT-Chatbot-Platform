from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime, Boolean, String
from datetime import datetime, timezone

from app.db.base import Base

class ChatHistory(Base):
    __tablename__ = "chat_history"
    
    id = Column(Integer, primary_key=True, index=True)
    
    chatbot_id = Column(
        Integer,
        ForeignKey("chatbots.id"),
        nullable=False
    )
    # Visitor Session Identifier
    session_id = Column(String, nullable=True)

    user_query = Column(Text, nullable=False)
    
    ai_response = Column(Text, nullable=False)

    resolved = Column(Boolean, default=False)
    
    created_at = Column(
        DateTime,
        default=datetime.now(timezone.utc)
    )