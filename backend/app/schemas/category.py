from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, field_validator


class CategoryBase(BaseModel):
    name: str
    slug: str

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()


class CategoryOut(CategoryBase):
    id: int
    parent_id: Optional[int] = None
    created_at: datetime
    skill_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class CategoryTinyOut(CategoryBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class CategoryTreeOut(CategoryOut):
    subcategories: List["CategoryTreeOut"] = []
