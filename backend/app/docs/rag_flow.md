# RAG Flow

1. User uploads PDF
2. Extract text
3. Split into chunks
4. Convert to embeddings
5. Store in FAISS

Query:
1. User asks question
2. Convert to embedding
3. Retrieve top chunks
4. Send to LLM
5. Return response