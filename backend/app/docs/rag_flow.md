# RAG flow

## Knowledge ingestion

1. An authenticated client sends a PDF, TXT, DOCX, or webpage URL to FastAPI.
2. FastAPI verifies chatbot ownership.
3. The file or scraped text is saved below the configured uploads directory.
4. A document record is stored in SQLite.
5. Text is loaded and split into chunks.
6. Chunks are embedded and stored in the chatbot's FAISS index.

Existing sources for the chatbot are considered when rebuilding the combined index.

## Retrieval

1. The user submits a question.
2. FastAPI validates chatbot ownership for authenticated test chat.
3. The chatbot's FAISS index is loaded.
4. The configured retriever selects relevant chunks.
5. Conversation history may be added to provide context.
6. A follow-up question may be condensed into a standalone question when history exists.

## Generation

1. FastAPI combines the system prompt, rules, history, retrieved context, and question.
2. The Groq-backed chat model generates the answer.
3. The test endpoint streams response chunks over SSE and does not persist test conversations.
4. The public endpoint may persist history and analytics depending on public route behavior.

## Failure states

- Missing vector index: report that no documents have been indexed.
- Missing provider key: FastAPI should report provider configuration error.
- Retriever/load failure: avoid returning a success-shaped answer.
- Public/owner route failure: FastAPI should return an appropriate HTTP/SSE error.

