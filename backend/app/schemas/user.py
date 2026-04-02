from pydantic import BaseModel, ConfigDict
import uuid
from app.database.models.enum import SystemRole


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    first_name: str
    last_name: str
    image_url: str | None
    system_role: SystemRole
