import uuid
from datetime import date
from pydantic import BaseModel, ConfigDict
from app.schemas.attachment import AttachmentCreate, AttachmentOut

class WorkExperienceCreate(BaseModel):
    role: str
    company: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None
    company_address: str | None = None
    company_website: str | None = None
    attachments: list[AttachmentCreate] | None = None

class WorkExperienceUpdate(BaseModel):
    role: str | None = None
    company: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description: str | None = None
    company_address: str | None = None
    company_website: str | None = None
    attachments: list[AttachmentCreate] | None = None

class WorkExperienceOut(BaseModel):
    id: uuid.UUID
    collaborator_id: uuid.UUID
    role: str
    company: str
    start_date: date
    end_date: date | None
    is_current: bool
    description: str | None
    company_address: str | None
    company_website: str | None
    attachments: list[AttachmentOut]

    model_config = ConfigDict(from_attributes=True)
