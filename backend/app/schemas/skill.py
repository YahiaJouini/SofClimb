from datetime import datetime
from pydantic import BaseModel, ConfigDict


class SkillOut(BaseModel):
    id: int
    slug: str
    name: str
    category_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SkillBrowseOut(SkillOut):
    owned: bool


class SkillTinyOut(BaseModel):
    id: int
    name: str
    slug: str

    model_config = ConfigDict(from_attributes=True)
