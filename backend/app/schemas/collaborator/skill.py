from pydantic import BaseModel, ConfigDict, Field


class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str

    model_config = ConfigDict(from_attributes=True)


class CollaboratorSkillOut(BaseModel):
    id: int
    slug: str
    name: str
    category: CategoryOut
    proficiency_level: int

    model_config = ConfigDict(from_attributes=True)


class AddSkillItem(BaseModel):
    skill_id: int
    proficiency_level: int | None = Field(default=None, ge=1, le=5)


class AddSkillsRequest(BaseModel):
    skills: list[AddSkillItem] = Field(min_length=1)


class RemoveSkillsRequest(BaseModel):
    skill_ids: list[int] = Field(min_length=1)


class UpdateProficiencyRequest(BaseModel):
    proficiency_level: int = Field(ge=1, le=5)
