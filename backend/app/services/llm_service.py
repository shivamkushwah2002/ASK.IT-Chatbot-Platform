from langchain_openai import ChatOpenAI
from app.core.config import settings

def get_llm(temperature: float = 0.3):
    """
    Returns Ollama LLM instance with custom temperature
    """
    llm = ChatOpenAI(
        model="openai/gpt-oss-120b:free",
        base_url="https://openrouter.ai/api/v1",
        api_key=settings.OPENROUTER_API_KEY,
        temperature=temperature
    )

    return llm