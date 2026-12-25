# Architecture

## Runtime components

### Streamlit owner UI

Streamlit is the replacement owner frontend for the former React dashboard. It renders forms and pages, keeps transient UI state, and communicates with FastAPI over HTTP.

Streamlit should not directly access SQLAlchemy, SQLite, FAISS, LangChain RAG services, or provider secrets.

### FastAPI application

`backend/app/main.py` is the FastAPI dashboard/public application. It registers:

- authentication routes;
- chatbot routes;
- upload/document routes;
- test-chat routes;
- analytics routes; and
- public/static widget routes.

FastAPI owns business validation, ownership checks, database access, document processing, RAG, and provider credentials.

### SQLite

SQLite is the initial application database. SQLAlchemy manages users, chatbots, documents, chat history, and analytics.

The database location is configured through `DATABASE_URL`. Relative SQLite URLs are normalized in application configuration where possible.

### FAISS

Document text is chunked and embedded for a separate FAISS index per chatbot. Indexes are stored below `backend/vectorstores/chatbot_<id>/`.

### Groq

LLM calls use the Groq OpenAI-compatible endpoint. `GROQ_API_KEY` and `GROQ_MODEL` are backend configuration.

## Request flow

```text
Streamlit page
  -> api_client.py
  -> FastAPI route
  -> SQLAlchemy/SQLite or RAG service
  -> response or SSE stream
  -> Streamlit
```

## Public widget flow

```text
External website
  -> widget.js
  -> FastAPI public route
  -> RAG service
  -> Groq
  -> SSE response
```

The public flow must remain separated from owner JWT-protected routes. Deployment needs explicit CORS and public chatbot enablement policies.

## Process layout

For local development, run FastAPI and Streamlit as separate processes:

- FastAPI: `127.0.0.1:8000`
- Streamlit: `127.0.0.1:8501`

Do not run `backend/app/main.py` and `widget_server.py` on the same host/port.

