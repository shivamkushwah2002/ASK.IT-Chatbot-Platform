"""Shared FastAPI dependencies for route handlers."""

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
import jwt
from jwt.exceptions import InvalidTokenError

from app.db.session import get_db
from app.db.models.user import User
from app.core.config import settings

# Enables token extraction from Authorization header and populates Swagger UI auth.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def _decode_token(token: str, db: Session):
    """Shared JWT decode logic used by both auth dependencies."""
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

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    Decode JWT token from Authorization header and return the corresponding database user.
    """
    return _decode_token(token, db)


def get_current_user_from_query(token: str, db: Session = Depends(get_db)):
    """
    Decode JWT token from a query parameter (used by endpoints that must be
    opened directly in a browser tab, e.g. PDF view, where setting a custom
    Authorization header is not possible).
    """
    return _decode_token(token, db)
