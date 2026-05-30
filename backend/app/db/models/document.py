from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime, timezone

from app.db.base import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)

    chatbot_id = Column(
        Integer,
        ForeignKey("chatbots.id")
    )

    filename = Column(String, nullable=False)

    filepath = Column(String, nullable=False)

    file_size = Column(Integer, nullable=True)  # size in bytes

    uploaded_at = Column(
        DateTime,
        default=datetime.now(timezone.utc)
    )