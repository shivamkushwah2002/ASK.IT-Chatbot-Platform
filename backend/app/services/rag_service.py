"""Retrieval-Augmented Generation (RAG) Service

Orchestrates the complete RAG pipeline: load PDF → chunk → embed → store → retrieve → answer.
Coordinates document processing and query answering using FAISS and LLM.

Dependencies: LangChain, FAISS, Ollama, sentence-transformers
"""

# Implementation pending
# Class to implement: RAGService
#   - __init__(model_name, llm_url): Initialize with models
#   - process_document(pdf_path, user_id): Load, chunk, embed, and store PDF
#   - query(question, user_id, top_k): Query and generate answer with context