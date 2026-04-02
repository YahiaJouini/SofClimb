import uuid

from pydantic import BaseModel, ConfigDict


class ProfileUpdate(BaseModel):
    current_job_title: str
    department: str


class ProfileOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    current_job_title: str
    department: str

    model_config = ConfigDict(from_attributes=True)
