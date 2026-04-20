from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import Optional
from .user import UserTinyOut


class SkillOut(BaseModel):
    id: int
    slug: str
    name: str
    category_id: int
    created_at: datetime
    created_by: UserTinyOut
    updated_by: Optional[UserTinyOut] = None

    model_config = ConfigDict(from_attributes=True)
