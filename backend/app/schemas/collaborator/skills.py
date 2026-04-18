from pydantic import BaseModel, Field


class UserSkillOut(BaseModel):
    slug: str
    name: str
    category: str
    proficiency_level: int


class AddSkillsRequest(BaseModel):
    skill_slugs: list[str] = Field(min_length=1)


class RemoveSkillsRequest(BaseModel):
    skill_slugs: list[str] = Field(min_length=1)


class UpdateProficiencyRequest(BaseModel):
    proficiency_level: int = Field(ge=1, le=5)
