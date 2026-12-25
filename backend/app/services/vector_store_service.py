import os
import shutil

from langchain_community.vectorstores import FAISS

from app.core.config import VECTORSTORES_DIR
from app.services.embedding_service import get_embedding_model


def get_vector_store_path(chatbot_id: int) -> str:
    """Return the absolute path to a chatbot's FAISS vector store directory."""
    return str(VECTORSTORES_DIR / f"chatbot_{chatbot_id}")


def create_vector_store(chunks, chatbot_id: int):
    """Creates and saves a FAISS vector store for a chatbot."""
    embeddings = get_embedding_model()
    vectorstore = FAISS.from_documents(chunks, embeddings)
    save_path = get_vector_store_path(chatbot_id)
    os.makedirs(save_path, exist_ok=True)
    vectorstore.save_local(save_path)
    return save_path


def load_vector_store(chatbot_id: int):
    """Loads an existing FAISS vector store for a chatbot."""
    embeddings = get_embedding_model()
    path = get_vector_store_path(chatbot_id)
    return FAISS.load_local(
        path,
        embeddings,
        allow_dangerous_deserialization=True,
    )


def rebuild_vector_store(chatbot_id: int, remaining_filepaths: list[str]) -> str | None:
    """
    Rebuild the FAISS index from scratch using the remaining files.
    Wipes the store if no files remain or no text chunks are produced.
    """
    from app.utils.pdf_loader import load_pdf
    from app.utils.text_splitter import split_documents

    save_path = get_vector_store_path(chatbot_id)

    if not remaining_filepaths:
        if os.path.exists(save_path):
            shutil.rmtree(save_path)
        return None

    all_chunks = []
    for filepath in remaining_filepaths:
        if os.path.exists(filepath):
            docs = load_pdf(file_path=filepath)
            chunks = split_documents(documents=docs)
            all_chunks.extend(chunks)

    if not all_chunks:
        if os.path.exists(save_path):
            shutil.rmtree(save_path)
        return None

    embeddings = get_embedding_model()
    vectorstore = FAISS.from_documents(all_chunks, embeddings)
    os.makedirs(save_path, exist_ok=True)
    vectorstore.save_local(save_path)
    return save_path
