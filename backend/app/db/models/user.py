"""User Database Model

Defines the User model for SQLAlchemy ORM representing users in the system.
Stores authentication credentials and user metadata.
"""

from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from app.db.base import Base

class User(Base):
    """
    User account model with authentication credentials.
    
    Attributes:
        id: Primary key - unique user identifier
        email: Unique email address used for login (indexed)
        hashed_password: Bcrypt hashed password
        created_at: Account creation timestamp (auto-set by database)
    """
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime, server_default=func.now())