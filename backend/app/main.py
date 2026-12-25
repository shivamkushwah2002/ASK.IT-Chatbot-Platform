"""FastAPI application entry point — configures middleware and registers routers."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# testing widget
from fastapi.staticfiles import StaticFiles

from app.api.routes import auth, upload, chat, chatbot, analytics, public
from app.core.config import settings
from app.db.session import init_db

app = FastAPI(title="AI Chatbot Saas")

cors_origins = (
    ["*"]
    if settings.CORS_ORIGINS.strip() == "*"
    else [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=cors_origins != ["*"],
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

init_db()

@app.get("/")
def root():
    """Health check."""
    return {"Message": "API running"}
