import os
import shutil

from langchain_community.vectorstores import FAISS

from app.services.embedding_service import get_embedding_model


def create_vector_store(chunks, chatbot_id: int):
    """
    Creates and saves FAISS vector store.
    """
    embeddings = get_embedding_model()

    vectorstore = FAISS.from_documents(chunks, embeddings)

    save_path = f"vectorstores/chatbot_{chatbot_id}"

    os.makedirs(save_path, exist_ok=True)

    vectorstore.save_local(save_path)

    return save_path


def load_vector_store(chatbot_id: int):
    """
    Loads existing FAISS vector store.
    """
    embeddings = get_embedding_model()

    path = f"vectorstores/chatbot_{chatbot_id}"

    vectorstore = FAISS.load_local(
        path,
        embeddings,
        allow_dangerous_deserialization=True
    )

    return vectorstore


def rebuild_vector_store(chatbot_id: int, remaining_filepaths: list[str]) -> str | None:
    """
    Rebuild the FAISS index from scratch using the remaining PDF files.

    Called after a document is deleted so the vector store reflects
    only the documents still in the knowledge base.

    Args:
        chatbot_id: The chatbot whose store to rebuild.
        remaining_filepaths: Absolute/relative paths of PDFs still in the DB.

    Returns:
        The save path if rebuilt, or None if the store was wiped (no files left).
    """
    from app.utils.pdf_loader import load_pdf
    from app.utils.text_splitter import split_documents

    save_path = f"vectorstores/chatbot_{chatbot_id}"

    # No files left → wipe the entire vector store directory
    if not remaining_filepaths:
        if os.path.exists(save_path):
            shutil.rmtree(save_path)
        return None

    # Load + split all remaining PDFs
    all_chunks = []
    for filepath in remaining_filepaths:
        if os.path.exists(filepath):
            docs = load_pdf(file_path=filepath)
            chunks = split_documents(documents=docs)
            all_chunks.extend(chunks)

    if not all_chunks:
        # Files exist on disk but produced no chunks — wipe store
        if os.path.exists(save_path):
            shutil.rmtree(save_path)
        return None

    embeddings = get_embedding_model()
    vectorstore = FAISS.from_documents(all_chunks, embeddings)
    os.makedirs(save_path, exist_ok=True)
    vectorstore.save_local(save_path)

    return save_path
