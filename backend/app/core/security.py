"""Security and Cryptography Module

Handles password hashing, verification, and JWT token generation.
Uses bcrypt for password hashing with SHA256 pre-hashing for enhanced security.
"""

from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext

from app.core.config import settings

import hashlib

# Bcrypt context with automatic scheme detection for password migration
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def _pre_hash(password: str) -> str:
    """
    Apply SHA256 pre-hash before bcrypt.
    
    Handles passwords exceeding bcrypt's 72-byte limit by hashing first.
    
    Args:
        password: Plain text password
    
    Returns:
        SHA256 hexadecimal hash
    """
    return hashlib.sha256(password.encode()).hexdigest()

def hash_password(password: str) -> str:
    """
    Hash password with SHA256 + bcrypt for storage.
    
    Args:
        password: Plain text password
    
    Returns:
        Bcrypt hashed password (includes random salt)
    """
    return pwd_context.hash(_pre_hash(password))

def verify_password(password: str, hashed: str) -> bool:
    """
    Verify password against stored hash using constant-time comparison.
    
    Args:
        password: Plain text password to verify
        hashed: Bcrypt hash from database
    
    Returns:
        True if password matches, False otherwise
    """
    return pwd_context.verify(_pre_hash(password), hashed)

def create_access_token(data: dict) -> str:
    """
    Generate JWT access token with expiration.
    
    Args:
        data: Payload data (typically {"sub": user_id})
    
    Returns:
        Encoded JWT token string
    
    Note:
        Token expiration time is configured in settings.ACCESS_TOKEN_EXPIRE_MINUTES
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)