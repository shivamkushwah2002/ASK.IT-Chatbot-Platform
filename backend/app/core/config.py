"""Application settings loaded from environment variables."""

from pydantic import Field
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """Pydantic-settings model sourced from the .env file."""
    JWT_SECRET: str
    JWT_ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    DATABASE_URL: str
    OPENROUTER_API_KEY:str

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8"
    }

settings = Settings()  # type: ignore