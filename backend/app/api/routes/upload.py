"""PDF upload routes."""

from fastapi import APIRouter, UploadFile, File, Depends
from app.api.deps import get_current_user


router = APIRouter()

@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...), user = Depends(get_current_user)):
    """Accept a PDF upload. Extraction, chunking, and embedding are not yet implemented."""
    return {
        "user_id": user.id,
        "filename": file.filename,
        "message": "PDF uploaded successfully"
    }