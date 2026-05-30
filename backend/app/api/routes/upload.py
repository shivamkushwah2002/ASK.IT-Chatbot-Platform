"""PDF upload and document management routes."""
import os
import shutil

from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from fastapi.responses import FileResponse

from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_current_user_from_query, get_db
from app.db.models.document import Document
from app.db.models.chatbot import Chatbot

from app.utils.pdf_loader import load_pdf
from app.utils.text_splitter import split_documents

from app.services.vector_store_service import create_vector_store, rebuild_vector_store
from app.schemas.document import DocumentUpdate

router = APIRouter()


# ─── Helper ────────────────────────────────────────────────────────────────────

def _get_owned_document(doc_id: int, user, db: Session) -> Document:
    """
    Fetch a document and verify ownership through its chatbot.
    Raises 404 if not found or 403 if the user doesn't own it.
    """
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    chatbot = (
        db.query(Chatbot)
        .filter(Chatbot.id == doc.chatbot_id, Chatbot.user_id == user.id)
        .first()
    )
    if not chatbot:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    return doc


# ─── Upload ─────────────────────────────────────────────────────────────────────

@router.post("/")
async def upload_pdf(
    chatbot_id: int,
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload a PDF to a chatbot's knowledge base.
    Extracts text, splits into chunks, and stores embeddings in FAISS.
    """
    chatbot = (
        db.query(Chatbot)
        .filter(Chatbot.id == chatbot_id, Chatbot.user_id == user.id)
        .first()
    )

    if not chatbot:
        return {"error": "Chatbot not found"}

    # Create uploads directory
    os.makedirs("uploads", exist_ok=True)

    file_path = f"uploads/{file.filename}"

    # Save uploaded file and capture its size
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(file_path)

    # Load PDF → split → embed
    documents = load_pdf(file_path=file_path)
    chunks = split_documents(documents=documents)
    vector_path = create_vector_store(chunks, chatbot.id)

    document = Document(
        chatbot_id=chatbot.id,
        filename=file.filename,
        filepath=file_path,
        file_size=file_size
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return {
        "message": "PDF processed successfully",
        "document_id": document.id,
        "chunks_created": len(chunks),
        "vector_store": vector_path,
        "file_size": file_size
    }


# ─── List ───────────────────────────────────────────────────────────────────────

@router.get("/")
def get_uploaded_documents(
    chatbot_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all documents for a chatbot."""
    chatbot = (
        db.query(Chatbot)
        .filter(Chatbot.id == chatbot_id, Chatbot.user_id == user.id)
        .first()
    )

    if not chatbot:
        return {"error": "Chatbot not found"}

    documents = (
        db.query(Document)
        .filter(Document.chatbot_id == chatbot.id)
        .order_by(Document.uploaded_at.desc())
        .all()
    )

    return documents


# ─── Single Document ─────────────────────────────────────────────────────────────

@router.get("/{doc_id}")
def get_document(
    doc_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get metadata for a single document."""
    doc = _get_owned_document(doc_id, user, db)
    return doc


# ─── View (serve raw PDF) ────────────────────────────────────────────────

@router.get("/{doc_id}/view")
def view_document(
    doc_id: int,
    user=Depends(get_current_user_from_query),
    db: Session = Depends(get_db)
):
    """
    Stream the raw PDF file to the browser so it can be read inline.
    Returns the file with Content-Disposition: inline so browsers open
    their built-in PDF viewer instead of downloading the file.
    """
    doc = _get_owned_document(doc_id, user, db)

    if not os.path.exists(doc.filepath):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PDF file not found on server"
        )

    return FileResponse(
        path=doc.filepath,
        media_type="application/pdf",
        filename=doc.filename,
        headers={"Content-Disposition": f'inline; filename="{doc.filename}"'}
    )

# ─── Rename ──────────────────────────────────────────────────────────────────────

@router.patch("/{doc_id}")
def rename_document(
    doc_id: int,
    payload: DocumentUpdate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Rename a document's display name.
    Only changes the `filename` field — the file on disk is not moved.
    """
    doc = _get_owned_document(doc_id, user, db)

    doc.filename = payload.filename
    db.commit()
    db.refresh(doc)

    return doc


# ─── Delete ──────────────────────────────────────────────────────────────────────

@router.delete("/{doc_id}")
def delete_document(
    doc_id: int,
    user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a document:
    1. Remove the raw PDF file from disk
    2. Delete the Document record from the DB
    3. Rebuild the FAISS vector store from all remaining documents
       (or wipe the store if no documents remain)
    """
    doc = _get_owned_document(doc_id, user, db)
    chatbot_id = doc.chatbot_id
    filepath = doc.filepath

    # 1. Remove the raw PDF file from disk
    if os.path.exists(filepath):
        os.remove(filepath)

    # 2. Delete the DB record
    db.delete(doc)
    db.commit()

    # 3. Find remaining documents for this chatbot
    remaining = (
        db.query(Document)
        .filter(Document.chatbot_id == chatbot_id)
        .all()
    )
    remaining_paths = [d.filepath for d in remaining]

    # 4. Rebuild (or wipe) the FAISS vector store
    rebuild_vector_store(chatbot_id, remaining_paths)

    return {
        "message": "Document deleted and knowledge base updated",
        "documents_remaining": len(remaining)
    }