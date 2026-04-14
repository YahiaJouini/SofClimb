from pydantic import BaseModel, ConfigDict

from app.database.models.enum import SystemRole


class SkillOut(BaseModel):
    id: int
    name: str
    category_id: int
    created_by_role: SystemRole

    model_config = ConfigDict(from_attributes=True)
