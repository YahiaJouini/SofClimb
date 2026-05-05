import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict
from app.database.models.enum import AttachmentType


class AttachmentBase(BaseModel):
    type: AttachmentType
    url: str
    title: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    mime_type: Optional[str] = None


class AttachmentCreate(AttachmentBase):
    pass


class AttachmentOut(AttachmentBase):
    id: uuid.UUID

    model_config = ConfigDict(from_attributes=True)
