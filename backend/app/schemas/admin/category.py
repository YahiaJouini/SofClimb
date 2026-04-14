from pydantic import BaseModel, Field, field_validator


class CategoryCreate(BaseModel):
    name: str = Field(min_length=1)

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()


class CategoryUpdate(BaseModel):
    name: str = Field(min_length=1)

    @field_validator("name")
    @classmethod
    def trim_name(cls, v: str) -> str:
        return v.strip()
