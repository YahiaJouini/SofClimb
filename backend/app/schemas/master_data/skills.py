from pydantic import BaseModel, Field, field_validator


class SkillCreate(BaseModel):
    name: str = Field(min_length=1)
    category_slug: str

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()


class SkillUpdate(BaseModel):
    name: str = Field(min_length=1)

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()
