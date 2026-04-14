from pydantic import BaseModel, Field


class UserSkillOut(BaseModel):
    skill_id: int
    skill_name: str
    category: str
    proficiency_level: int


class AddSkillsRequest(BaseModel):
    skill_ids: list[int] = Field(min_length=1)


class RemoveSkillsRequest(BaseModel):
    skill_ids: list[int] = Field(min_length=1)


class UpdateProficiencyRequest(BaseModel):
    proficiency_level: int = Field(ge=1, le=5)
