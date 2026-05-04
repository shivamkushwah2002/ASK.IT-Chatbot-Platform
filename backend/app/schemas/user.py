"""Pydantic schemas for user authentication requests and responses."""

from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    """Signup request payload."""
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    """Login request payload."""
    email: EmailStr
    password: str

class Token(BaseModel):
    """JWT authentication response."""
    access_token: str
    token_type: str = "bearer"