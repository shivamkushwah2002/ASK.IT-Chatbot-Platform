from pydantic import BaseModel


class ChatRequest(BaseModel):
    """Request body for the authenticated dashboard test endpoint."""
    chatbot_id: int
    question: str
    session_id: str | None = None
    system_prompt: str | None = None
    temperature: float | None = None


class PublicChatRequest(BaseModel):
    """Request body for the public end-user chat endpoint (no auth required).
    chatbot_id is supplied as a URL path parameter, not in the body.
    """
    question: str
    session_id: str | None = None