from pydantic import BaseModel, field_validator


class DocumentUpdate(BaseModel):
    """Request body for renaming a document. Only the display name can be changed."""
    filename: str

    @field_validator("filename")
    @classmethod
    def filename_not_empty(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Filename cannot be empty")
        return v
