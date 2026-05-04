"""Database Session Configuration

Manages SQLAlchemy engine and session factory for database connections.
Provides dependency injection for database sessions in routes.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings

# Create database engine from connection URL in settings
# Reuses connections for performance
engine = create_engine(settings.DATABASE_URL)

# Session factory bound to the engine
# Used to create new sessions for each request
SessionLocal = sessionmaker(bind=engine)

def get_db():
    """
    Dependency that provides a database session for route handlers.
    
    Automatically closes the session after the request completes.
    Use with FastAPI Depends() in route functions.
    
    Yields:
        SQLAlchemy Session object
    
    Example:
        @app.get("/users")
        def get_users(db: Session = Depends(get_db)):
            return db.query(User).all()
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()