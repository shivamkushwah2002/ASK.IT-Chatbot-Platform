"""Application settings loaded from environment variables."""

from pathlib import Path
from pydantic_settings import BaseSettings
from pydantic import field_validator

BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent
DEFAULT_DB_PATH = BACKEND_DIR / "askit.db"
UPLOADS_DIR = BACKEND_DIR / "uploads"
VECTORSTORES_DIR = BACKEND_DIR / "vectorstores"


class Settings(BaseSettings):
    """Pydantic-settings model sourced from the .env file."""

    JWT_SECRET: str = "askit-local-dev-secret-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    DATABASE_URL: str = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    HF_TOKEN: str = ""
    CORS_ORIGINS: str = "*"

    model_config = {
        "env_file": [str(ROOT_DIR / ".env"), str(BACKEND_DIR / ".env")],
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }

    @field_validator("DATABASE_URL")
    @classmethod
    def normalize_sqlite_url(cls, value: str) -> str:
        if not value.startswith("sqlite"):
            return value

        prefix = "sqlite:///"
        if not value.startswith(prefix):
            return value

        raw_path = value[len(prefix):]
        path = Path(raw_path)
        if not path.is_absolute() and not (len(raw_path) >= 2 and raw_path[1] == ":"):
            path = ROOT_DIR / path

        return f"sqlite:///{path.as_posix()}"


settings = Settings()
