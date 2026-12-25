# Backend documentation

## Contents

- [Architecture](architecture.md)
- [Setup and configuration](setup.md)
- [API overview](api.md)
- [RAG flow](rag_flow.md)
- [Future scope](future_scope.md)

## Overview

The Ask.it backend is a FastAPI application backed by SQLite and per-chatbot FAISS indexes. Streamlit is the owner UI and should communicate with FastAPI through HTTP rather than importing backend modules.

