"""Database Module

Manages all database operations including:
    - session: Connection pooling and session management
    - base: SQLAlchemy declarative base for ORM models
    - models: Database model definitions (User, ChatHistory, etc.)

Entry point: import database session via app.db.session.get_db()
"""
