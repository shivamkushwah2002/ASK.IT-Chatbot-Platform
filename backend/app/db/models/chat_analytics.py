from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime, Boolean

from datetime import datetime, timezone

from app.db.base import Base

class ChatAnalytics(Base):
    __tablename__ = "chat_analytics"

    id = Column(Integer, primary_key=True, index=True )

    chatbot_id = Column(Integer, ForeignKey("chatbots.id"), nullable=False)

    user_query_summary = Column(Text, nullable=False)

    bot_response_summary = Column(Text, nullable=False)

    resolved = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.now(timezone.utc))