"""Chat query routes."""

from fastapi import APIRouter, Depends
from app.api.deps import get_current_user

router = APIRouter()

@router.post("/")
def chat(
    query: dict,
    user = Depends(get_current_user)):
    """Return a response to the user's question. Currently a mock — FAISS retrieval and LLM generation are not yet implemented."""
    return {
        "user_id": user.id,
        "question": query.get("question"),
        "answer": "This is a demo response."
    }