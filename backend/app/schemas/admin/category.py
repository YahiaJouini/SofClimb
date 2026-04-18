from pydantic import BaseModel, Field
from app.schemas.category import CategoryBase


class CategoryCreate(CategoryBase):
    parent_slug: str | None = None


class CategoryUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    parent_slug: str | None = None
