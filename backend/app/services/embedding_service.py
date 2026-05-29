"""Vector embedding service (sentence-transformers + FAISS)."""

from langchain_community.embeddings import HuggingFaceBgeEmbeddings

def get_embedding_model():
    """
    Returns embedding model
    """
    embedding_model = HuggingFaceBgeEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )

    return embedding_model
