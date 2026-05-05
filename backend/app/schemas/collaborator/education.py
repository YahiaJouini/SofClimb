import uuid
from datetime import date
from pydantic import BaseModel, ConfigDict
from app.schemas.attachment import AttachmentCreate, AttachmentOut

class EducationCreate(BaseModel):
    degree: str
    institution: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None
    attachments: list[AttachmentCreate] | None = None

class EducationUpdate(BaseModel):
    degree: str | None = None
    institution: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description: str | None = None
    attachments: list[AttachmentCreate] | None = None

class EducationOut(BaseModel):
    id: uuid.UUID
    collaborator_id: uuid.UUID
    degree: str
    institution: str
    start_date: date
    end_date: date | None
    is_current: bool
    description: str | None
    attachments: list[AttachmentOut]

    model_config = ConfigDict(from_attributes=True)
