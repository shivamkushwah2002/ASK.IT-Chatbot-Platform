"""FastAPI application entry point — configures middleware and registers routers."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# testing widget
from fastapi.staticfiles import StaticFiles

from app.api.routes import auth, upload, chat, chatbot, analytics, public

app = FastAPI(title="AI Chatbot Saas")

app.add_middleware(
    CORSMiddleware,
        allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://ask-it-ai.netlify.app",
    ],  # Development: allow all origins. Restrict in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# only for testing purpose
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

app.mount(
    "/static",
    StaticFiles(directory=os.path.join(BASE_DIR, "static")),
    name="static"
)

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(upload.router, prefix="/upload", tags=["Upload"])
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(chatbot.router, prefix="/chatbot", tags=["Chatbot"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(public.router, prefix="/public", tags=["Public"])

@app.get("/")
def root():
    """Health check."""
    return {"Message": "API running"}
