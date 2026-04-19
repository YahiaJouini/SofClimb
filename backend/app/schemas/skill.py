from datetime import datetime
from pydantic import BaseModel, ConfigDict

from app.database.models.enum import SystemRole


class SkillOut(BaseModel):
    id: int
    slug: str
    name: str
    category_id: int
    created_by_role: SystemRole
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
