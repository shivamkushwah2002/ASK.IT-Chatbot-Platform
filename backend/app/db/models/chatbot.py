from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime, timezone

from app.db.base import Base

class Chatbot(Base):
    __tablename__ ="chatbots"
    
    id = Column(Integer, primary_key=True, index=True)
    
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    
    name=Column(
        String,
        nullable=False
    )
    
    description = Column(
        String,
        nullable=True
    )
    
    created_at = Column(
        DateTime,
        default=datetime.now(timezone.utc)
    )