"""Vector embedding service (sentence-transformers + FAISS)."""

import os
from functools import lru_cache
from langchain_community.embeddings import HuggingFaceBgeEmbeddings

from app.core.config import settings


@lru_cache(maxsize=1)
def get_embedding_model():
    """Return a cached embedding model instance."""
    model_kwargs = {}
    if settings.HF_TOKEN:
        os.environ["HF_TOKEN"] = settings.HF_TOKEN
        os.environ["HUGGING_FACE_HUB_TOKEN"] = settings.HF_TOKEN
        model_kwargs["token"] = settings.HF_TOKEN

    return HuggingFaceBgeEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs=model_kwargs,
    )
