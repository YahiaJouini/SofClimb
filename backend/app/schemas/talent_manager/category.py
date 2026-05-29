from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime


class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255, pattern=r"^[a-z0-9-]+$")


class CategoryCreate(CategoryBase):
    parent_id: Optional[int] = None


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    slug: Optional[str] = Field(
        None, min_length=1, max_length=255, pattern=r"^[a-z0-9-]+$"
    )
    parent_id: Optional[int] = None


class CategoryResponse(CategoryBase):
    id: int
    parent_id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)


class CategoryOut(CategoryBase):
    id: int
    parent_id: Optional[int] = None
    parent_name: Optional[str] = None
    skill_count: int = 0
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class CategoryTreeOut(BaseModel):
    """A category node with recursive subcategories."""

    id: int
    name: str
    slug: str
    created_at: datetime
    skill_count: int = 0
    training_count: int = 0
    subcategory_count: int = 0
    total_skill_count: int = 0
    total_training_count: int = 0
    subcategories: list["CategoryTreeOut"] = []
    model_config = ConfigDict(from_attributes=True)
