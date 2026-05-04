"""Ask.it FastAPI Application

Main application entry point. Initializes FastAPI app, configures middleware,
and registers API route handlers.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, upload, chat

app = FastAPI(title="AI Chatbot Saas")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Development: allow all origins. Restrict in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(upload.router, prefix="/upload", tags=["Upload"])
app.include_router(chat.router, prefix="/chat", tags=["Chat"])

@app.get("/")
def root():
    """
    Health check endpoint.
    
    Returns:
        Status message confirming API is running
    """
    return {"Message": "API running"}
