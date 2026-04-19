from pydantic import BaseModel, Field, field_validator
from typing import Optional


class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255, pattern=r"^[a-z0-9-]+$")

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()


class SkillCreate(SkillBase):
    category_id: int


class SkillUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    slug: Optional[str] = Field(
        None, min_length=1, max_length=255, pattern=r"^[a-z0-9-]+$"
    )
    category_id: Optional[int] = None

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> Optional[str]:
        return v.strip() if v else v
