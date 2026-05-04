"""Password hashing and JWT token utilities."""

from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext

from app.core.config import settings

import hashlib

# deprecated="auto" transparently upgrades hashes on next verify.
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def _pre_hash(password: str) -> str:
    """SHA256-hash the password to work around bcrypt's 72-byte input limit."""
    return hashlib.sha256(password.encode()).hexdigest()

def hash_password(password: str) -> str:
    """Return a bcrypt hash of the password (SHA256 pre-applied)."""
    return pwd_context.hash(_pre_hash(password))

def verify_password(password: str, hashed: str) -> bool:
    """Verify a plaintext password against its stored bcrypt hash."""
    return pwd_context.verify(_pre_hash(password), hashed)

def create_access_token(data: dict) -> str:
    """Create a signed JWT with an expiry claim appended to `data`."""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)