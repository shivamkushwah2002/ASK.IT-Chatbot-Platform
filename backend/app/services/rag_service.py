"""RAG pipeline orchestrator (PDF → chunk → embed → store → retrieve → answer). Not yet implemented."""

# TODO: Implement RAGService
#   __init__(model_name, llm_url): initialize embedding model and LLM client
#   process_document(pdf_path, user_id): ingest and index a PDF for a given user
#   query(question, user_id, top_k) -> str: retrieve relevant chunks and generate an answer