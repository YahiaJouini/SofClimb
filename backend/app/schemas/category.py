from pydantic import BaseModel, ConfigDict

from app.schemas.skill import SkillOut


class CategoryOut(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class CategoryWithSkillsOut(CategoryOut):
    skills: list[SkillOut] = []
