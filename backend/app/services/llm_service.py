from langchain_openai import ChatOpenAI
from app.core.config import settings


def get_llm(temperature: float = 0.3):
    """Return a Groq-backed ChatOpenAI-compatible instance."""
    if not settings.GROQ_API_KEY:
        raise ValueError(
            "GROQ_API_KEY is not set. Add it to your .env file to enable chat responses."
        )
    return ChatOpenAI(
        model=settings.GROQ_MODEL,
        base_url="https://api.groq.com/openai/v1",
        api_key=settings.GROQ_API_KEY,
        temperature=temperature,
    )
