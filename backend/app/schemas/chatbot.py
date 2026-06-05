"""Pydantic schemas for chatbot creation requests."""

from pydantic import BaseModel

class ChatbotCreate(BaseModel):
    """Payload for creating a new chatbot."""
    name: str = "My Chatbot"
    description: str = ""
    domain: str | None = "customer_support"
    system_prompt: str | None = None
    temperature: float | None = 0.3

class ChatbotUpdate(BaseModel):
    """Payload for updating an existing chatbot."""
    name: str | None = None
    description: str | None = None
    domain: str | None = None
    system_prompt: str | None = None
    temperature: float | None = None

