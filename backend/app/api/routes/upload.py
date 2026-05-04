"""PDF Upload Routes Module

Handles PDF file uploads and processing initiation.
Currently accepts files and stores metadata; RAG processing planned.
"""

from fastapi import APIRouter, UploadFile, File, Depends
from app.api.deps import get_current_user


router = APIRouter()

@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...), user = Depends(get_current_user)):
    """
    Accept PDF upload from authenticated user.
    
    Args:
        file: PDF file object
        user: Authenticated user from JWT token
    
    Returns:
        dict: Upload confirmation with user_id and filename
    
    Note:
        Currently stores metadata only. Future implementation will extract text,
        chunk content, generate embeddings, and store in FAISS database.
    """
    return {
        "user_id": user.id,
        "filename": file.filename,
        "message": "PDF uploaded successfully"
    }