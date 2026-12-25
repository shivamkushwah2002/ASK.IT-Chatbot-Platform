"""
Lightweight FastAPI sidecar for the embeddable floating chat widget (Option B).

Serves ONLY:
- GET  /                   (health check)
- GET  /static/widget.js   (embeddable JS widget)
- POST /public/chat/{id}   (unauthenticated SSE chat endpoint, stores history & analytics)

Run from the repository root:
    uvicorn widget_server:app --port 8000 --reload
"""

import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import public
from app.db.session import init_db

init_db()

app = FastAPI(title="Ask.it Public Widget API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/static",
    StaticFiles(directory=str(BACKEND_DIR / "static")),
    name="static",
)

app.include_router(public.router, prefix="/public", tags=["Public"])


@app.get("/")
def root():
    return {"message": "Ask.it Public Widget API is running"}
