import uuid
from datetime import date
from pydantic import BaseModel, ConfigDict
from app.schemas.attachment import AttachmentCreate, AttachmentOut

class CertificationCreate(BaseModel):
    title: str
    issuer: str
    issue_date: date
    expiration_date: date | None = None
    attachments: list[AttachmentCreate] | None = None

class CertificationUpdate(BaseModel):
    title: str | None = None
    issuer: str | None = None
    issue_date: date | None = None
    expiration_date: date | None = None
    attachments: list[AttachmentCreate] | None = None

class CertificationOut(BaseModel):
    id: uuid.UUID
    collaborator_id: uuid.UUID
    title: str
    issuer: str
    issue_date: date
    expiration_date: date | None
    attachments: list[AttachmentOut]

    model_config = ConfigDict(from_attributes=True)
