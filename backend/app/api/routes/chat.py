"""Chat Query Routes Module

Handles user queries and generates AI responses based on uploaded documents.
Currently returns mock responses; RAG integration pending.
"""

from fastapi import APIRouter, Depends
from app.api.deps import get_current_user

router = APIRouter()

@router.post("/")
def chat(
    query: dict,
    user = Depends(get_current_user)):
    """
    Process user query and generate response based on uploaded documents.
    
    Args:
        query: Request body with 'question' key
        user: Authenticated user from JWT token
    
    Returns:
        dict: Response with user_id, question, and answer
    
    Note:
        Currently returns mock response for testing. Future implementation will
        retrieve similar document chunks from FAISS and generate grounded
        answers using LLM with retrieved context.
    """
    return {
        "user_id": user.id,
        "question": query.get("question"),
        "answer": "This is a demo response."
    }