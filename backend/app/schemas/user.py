"""User Request/Response Schemas

Pydantic models for request validation and response serialization.
Enforces type safety and data validation for user-related endpoints.
"""

from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    """
    User signup request validation.
    
    Attributes:
        email: Valid email address (must be unique)
        password: Raw password (will be hashed before storage)
    """
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    """
    User login request validation.
    
    Attributes:
        email: Registered email address
        password: Password to verify
    """
    email: EmailStr
    password: str

class Token(BaseModel):
    """
    Authentication token response.
    
    Attributes:
        access_token: JWT token for authenticated requests
        token_type: Token type (default 'bearer')
    """
    access_token: str
    token_type: str = "bearer"