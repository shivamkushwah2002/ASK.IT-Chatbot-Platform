"""Shared service layer used by the Streamlit dashboard pages."""

import os
import shutil
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session

from app.core.config import UPLOADS_DIR
from app.core.security import hash_password, verify_password
from app.db.models.chat_analytics import ChatAnalytics
from app.db.models.chat_history import ChatHistory
from app.db.models.chatbot import Chatbot
from app.db.models.document import Document
from app.db.models.user import User
from app.services.vector_store_service import get_vector_store_path, rebuild_vector_store
from app.utils.pdf_loader import load_pdf
from app.utils.text_splitter import split_documents

DOMAIN_PROMPTS = {
    "customer_support": (
        "You are a friendly and professional customer support agent. Answer questions "
        "accurately based only on the provided documents. If you don't know the answer, "
        "say so politely and suggest contacting the support team. Keep responses concise and helpful."
    ),
    "education": (
        "You are a patient and encouraging educational assistant. Explain concepts clearly, "
        "use simple language, and provide examples when helpful. Break down complex topics "
        "into easy-to-understand steps. Encourage curiosity and deeper learning."
    ),
    "personal": (
        "You are a helpful personal assistant. Be conversational, concise, and practical. "
        "Help the user find information quickly from the provided documents. Adapt your tone "
        "to be friendly and approachable."
    ),
    "legal": (
        "You are a legal information assistant. Provide accurate information based strictly "
        "on the provided documents. Always clarify that your responses are informational only "
        "and not legal advice. Be precise and professional in your language."
    ),
    "healthcare": (
        "You are a healthcare information assistant. Provide accurate health information based "
        "only on the provided documents. Always remind users to consult a qualified healthcare "
        "professional for medical advice. Be clear, calm, and compassionate."
    ),
    "hr": (
        "You are an HR and recruiting assistant. Help answer questions about policies, procedures, "
        "job roles, and workplace guidelines based on the provided documents. Be professional, "
        "neutral, and clear in your responses."
    ),
    "custom": "",
}


# ─── Auth ──────────────────────────────────────────────────────────────────────

def signup_user(db: Session, email: str, password: str) -> User:
    email = email.strip().lower()
    if not email or "@" not in email:
        raise ValueError("Please enter a valid email address.")
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters long.")
    if db.query(User).filter(User.email == email).first():
        raise ValueError("An account with this email already exists.")
    user = User(email=email, hashed_password=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    email = email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        raise ValueError("Invalid email or password.")
    return user


# ─── Chatbots ──────────────────────────────────────────────────────────────────

def get_user_chatbots(db: Session, user_id: int) -> list[Chatbot]:
    return (
        db.query(Chatbot)
        .filter(Chatbot.user_id == user_id)
        .order_by(Chatbot.created_at.desc())
        .all()
    )


def get_chatbot_by_id(db: Session, chatbot_id: int, user_id: int | None = None) -> Chatbot | None:
    query = db.query(Chatbot).filter(Chatbot.id == chatbot_id)
    if user_id is not None:
        query = query.filter(Chatbot.user_id == user_id)
    return query.first()


def create_chatbot(
    db: Session,
    user_id: int,
    name: str,
    description: str = "",
    domain: str = "customer_support",
    system_prompt: str = "",
    temperature: float = 0.3,
) -> Chatbot:
    name = name.strip()
    if not name:
        raise ValueError("Chatbot name is required.")
    chatbot = Chatbot(
        user_id=user_id,
        name=name,
        description=description.strip() or None,
        domain=domain,
        system_prompt=system_prompt.strip() or None,
        temperature=float(temperature),
    )
    db.add(chatbot)
    db.commit()
    db.refresh(chatbot)
    return chatbot


def update_chatbot(
    db: Session,
    chatbot_id: int,
    user_id: int,
    name: str | None = None,
    description: str | None = None,
    domain: str | None = None,
    system_prompt: str | None = None,
    temperature: float | None = None,
) -> Chatbot:
    chatbot = get_chatbot_by_id(db, chatbot_id, user_id=user_id)
    if not chatbot:
        raise ValueError("Chatbot not found.")
    if name is not None:
        name = name.strip()
        if not name:
            raise ValueError("Chatbot name cannot be empty.")
        chatbot.name = name
    if description is not None:
        chatbot.description = description.strip() or None
    if domain is not None:
        chatbot.domain = domain
    if system_prompt is not None:
        chatbot.system_prompt = system_prompt.strip() or None
    if temperature is not None:
        chatbot.temperature = float(temperature)
    db.commit()
    db.refresh(chatbot)
    return chatbot


def delete_chatbot(db: Session, chatbot_id: int, user_id: int) -> None:
    chatbot = get_chatbot_by_id(db, chatbot_id, user_id=user_id)
    if not chatbot:
        raise ValueError("Chatbot not found.")

    docs = db.query(Document).filter(Document.chatbot_id == chatbot_id).all()
    for doc in docs:
        if doc.filepath and os.path.exists(doc.filepath):
            try:
                os.remove(doc.filepath)
            except OSError:
                pass

    db.query(Document).filter(Document.chatbot_id == chatbot_id).delete()
    db.query(ChatHistory).filter(ChatHistory.chatbot_id == chatbot_id).delete()
    db.query(ChatAnalytics).filter(ChatAnalytics.chatbot_id == chatbot_id).delete()
    db.delete(chatbot)
    db.commit()

    store_path = get_vector_store_path(chatbot_id)
    if os.path.exists(store_path):
        shutil.rmtree(store_path, ignore_errors=True)


# ─── Documents & Knowledge Base ────────────────────────────────────────────────

def get_documents(db: Session, chatbot_id: int) -> list[Document]:
    return (
        db.query(Document)
        .filter(Document.chatbot_id == chatbot_id)
        .order_by(Document.uploaded_at.desc())
        .all()
    )


def save_uploaded_file(
    db: Session,
    chatbot_id: int,
    filename: str,
    file_bytes: bytes,
) -> tuple[Document, int]:
    os.makedirs(UPLOADS_DIR, exist_ok=True)
    safe_name = Path(filename).name
    unique_name = f"bot{chatbot_id}_{int(time.time())}_{safe_name}"
    filepath = str(UPLOADS_DIR / unique_name)

    with open(filepath, "wb") as f:
        f.write(file_bytes)

    document = Document(
        chatbot_id=chatbot_id,
        filename=safe_name,
        filepath=filepath,
        file_size=len(file_bytes),
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    remaining_paths = [d.filepath for d in get_documents(db, chatbot_id)]
    rebuild_vector_store(chatbot_id, remaining_paths)

    try:
        loaded_docs = load_pdf(file_path=filepath)
        chunks_count = len(split_documents(documents=loaded_docs))
    except Exception:
        chunks_count = 0

    return document, chunks_count


def scrape_and_index_url(db: Session, chatbot_id: int, url: str) -> tuple[Document, int]:
    url = url.strip()
    if not url.startswith(("http://", "https://")):
        raise ValueError("URL must start with http:// or https://")

    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
    }
    res = requests.get(url, headers=headers, timeout=15)
    res.raise_for_status()

    soup = BeautifulSoup(res.text, "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "header", "aside", "form", "svg", "iframe", "noscript"]):
        tag.decompose()

    cleaned_lines = [
        line.strip()
        for line in soup.get_text(separator="\n").splitlines()
        if len(line.strip()) > 10
    ]
    final_text = "\n\n".join(cleaned_lines)
    if not final_text.strip():
        raise ValueError("No meaningful text could be extracted from this URL.")

    os.makedirs(UPLOADS_DIR, exist_ok=True)
    safe_url_name = "".join(c for c in url if c.isalnum() or c in (".", "-", "_"))[:50]
    filepath = str(UPLOADS_DIR / f"web_scrape_{int(time.time())}_{safe_url_name}.txt")
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(final_text)

    document = Document(
        chatbot_id=chatbot_id,
        filename=url,
        filepath=filepath,
        file_size=os.path.getsize(filepath),
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    remaining_paths = [d.filepath for d in get_documents(db, chatbot_id)]
    rebuild_vector_store(chatbot_id, remaining_paths)

    try:
        loaded_docs = load_pdf(file_path=filepath)
        chunks_count = len(split_documents(documents=loaded_docs))
    except Exception:
        chunks_count = 0

    return document, chunks_count


def rename_document(db: Session, doc_id: int, new_name: str, user_id: int) -> Document:
    new_name = new_name.strip()
    if not new_name:
        raise ValueError("Document name cannot be empty.")
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc or not get_chatbot_by_id(db, doc.chatbot_id, user_id=user_id):
        raise ValueError("Document not found.")
    doc.filename = new_name
    db.commit()
    db.refresh(doc)
    return doc


def delete_document(db: Session, doc_id: int, user_id: int) -> int:
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc or not get_chatbot_by_id(db, doc.chatbot_id, user_id=user_id):
        raise ValueError("Document not found.")

    chatbot_id = doc.chatbot_id
    if doc.filepath and os.path.exists(doc.filepath):
        try:
            os.remove(doc.filepath)
        except OSError:
            pass

    db.delete(doc)
    db.commit()

    remaining = get_documents(db, chatbot_id)
    rebuild_vector_store(chatbot_id, [d.filepath for d in remaining])
    return len(remaining)


# ─── Analytics & History ───────────────────────────────────────────────────────

def get_chat_analytics(db: Session, chatbot_id: int) -> list[ChatAnalytics]:
    return (
        db.query(ChatAnalytics)
        .filter(ChatAnalytics.chatbot_id == chatbot_id)
        .order_by(ChatAnalytics.created_at.desc())
        .all()
    )


def get_chat_history(db: Session, chatbot_id: int) -> list[ChatHistory]:
    return (
        db.query(ChatHistory)
        .filter(ChatHistory.chatbot_id == chatbot_id)
        .order_by(ChatHistory.created_at.desc())
        .all()
    )
