"""Dependency Injection Module

Provides reusable dependencies for route handlers, particularly for authentication
and current user retrieval from JWT tokens.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
import jwt
from jwt.exceptions import InvalidTokenError

from app.db.session import get_db
from app.db.models.user import User
from app.core.config import settings

# OAuth2 scheme for automatic swagger documentation and token extraction
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    Validate JWT token and return authenticated user.
    
    Used as a dependency in protected endpoints to ensure user authentication.
    
    Args:
        token: JWT from Authorization header (auto-extracted by OAuth2PasswordBearer)
        db: Database session for user lookup
    
    Returns:
        User object from database if token is valid
    
    Raises:
        HTTPException 401: Invalid, expired, or malformed token
        HTTPException 404: User not found in database
    """
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        
        user = db.query(User).filter(User.id == user_id).first()

        if user is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
        return user
    
    except InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
