from pydantic import BaseModel, ConfigDict, Field, field_validator

class SkillCategoryCreate(BaseModel):
    name: str = Field(min_length=1)

    @field_validator('name')
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()

class SkillCategoryUpdate(BaseModel):
    name: str = Field(min_length=1)

    @field_validator('name')
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()

class SkillCategoryOut(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)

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

class SkillCategoryWithSkillsOut(SkillCategoryOut):
    skills: list[SkillOut] = []
