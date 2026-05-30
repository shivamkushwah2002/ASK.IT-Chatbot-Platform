"""Pydantic schemas for chatbot creation requests."""

from pydantic import BaseModel

class ChatbotCreate(BaseModel):
    """Payload for creating a new chatbot."""
    name: str = "My Chatbot"
    description: str = ""

class ChatbotUpdate(BaseModel):
    """Payload for updating an existing chatbot."""
    name: str | None = None
    description: str | None = None

