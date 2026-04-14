from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.admin.category import CategoryOut

class SkillCreate(BaseModel):
    name: str = Field(min_length=1)
    category_id: int

    @field_validator('name')
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()

class SkillUpdate(BaseModel):
    name: str = Field(min_length=1)

    @field_validator('name')
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()

class SkillOut(BaseModel):
    id: int
    name: str
    category_id: int

    model_config = ConfigDict(from_attributes=True)

class CategoryWithSkillsOut(CategoryOut):
    skills: list[SkillOut] = []
