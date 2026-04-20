from pydantic import BaseModel, ConfigDict
import uuid
from app.database.models.enum import SystemRole


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole
    is_public: bool
    is_onboarded: bool

class UserUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    image_url: str | None = None
    is_public: bool | None = None

class OnboardRequest(BaseModel):
    first_name: str
    last_name: str



class UserTinyOut(BaseModel):
    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole 

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)