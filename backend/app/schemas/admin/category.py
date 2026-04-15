from typing import Optional
from pydantic import BaseModel, Field, field_validator
from app.schemas.category import CategoryBase


class CategoryCreate(CategoryBase):
    parent_id: Optional[int] = None


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    parent_id: Optional[int] = None

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        if v is not None:
            return v.strip()
