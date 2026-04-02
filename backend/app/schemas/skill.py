from pydantic import BaseModel, ConfigDict, Field


class EmployeeSkillCreate(BaseModel):
    skill_id: int
    proficiency_level: int = Field(ge=1, le=5)


class EmployeeSkillUpdate(BaseModel):
    proficiency_level: int = Field(ge=1, le=5)


class SkillOut(BaseModel):
    id: int
    category_id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class UserSkillOut(BaseModel):
    skill_id: int
    skill_name: str
    category: str
    proficiency_level: int
