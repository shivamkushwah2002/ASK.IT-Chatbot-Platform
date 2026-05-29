"""PDF upload routes."""
import os
import shutil

from fastapi import APIRouter, UploadFile, File, Depends

from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.db.models.document import Document


from app.utils.pdf_loader import load_pdf
from app.utils.text_splitter import split_documents

from app.services.vector_store_service import create_vector_store
from app.db.models.chatbot import Chatbot

router = APIRouter()

@router.post("/")
async def upload_pdf(
    chatbot_id: int,
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload PDF
    Extract text
    Split chunks
    Store embeddings in FAISS
    """
    chatbot = (
    db.query(Chatbot)
    .filter(
        Chatbot.id == chatbot_id,
        Chatbot.user_id == user.id
    )
    .first()
)

    if not chatbot:
        return {
        "error": "Chatbot not found"
    }

    # Create Uploads directory
    os.makedirs("uploads", exist_ok=True)

    file_path = f"uploads/{file.filename}"

    # Save uploaded file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Load PDF
    documents = load_pdf(file_path=file_path)

    # Split texgt 
    chunks = split_documents(documents=documents)

    # Create vector store
    vector_path = create_vector_store(chunks, chatbot.id)
    
    document = Document(
        chatbot_id=chatbot.id,
        filename=file.filename,
        filepath=file_path
    )
    
    db.add(document)
    db.commit()

    return {
        "message": "PDF processed successfully",
        "chunks_created": len(chunks),
        "vector_store": vector_path
    }
    
    
@router.get("/")
def get_uploaded_documents(
    chatbot_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    chatbot = (
        db.query(Chatbot)
        .filter(
            Chatbot.id == chatbot_id,
            Chatbot.user_id == user.id
        )
        .first()
    )

    if not chatbot:
        return {
            "error": "Chatbot not found"
        }

    documents = (
        db.query(Document)
        .filter(Document.chatbot_id == chatbot.id)
        .all()
    )

    return documents