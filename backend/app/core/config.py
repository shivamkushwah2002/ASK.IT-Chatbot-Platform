"""Application Configuration Module

Manages environment variables and application settings.
Loads configuration from .env file and provides type-safe access.
"""

from pydantic import Field
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """
    Application configuration from environment variables.
    
    All settings are loaded from .env file using pydantic_settings.
    
    Attributes:
        JWT_SECRET: Secret key for signing JWT tokens (must be strong)
        JWT_ALGORITHM: JWT encoding algorithm (default: HS256)
        ACCESS_TOKEN_EXPIRE_MINUTES: JWT token expiration time
        DATABASE_URL: PostgreSQL connection string
    """
    JWT_SECRET: str
    JWT_ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    DATABASE_URL: str

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8"
    }

settings = Settings()  # type: ignore