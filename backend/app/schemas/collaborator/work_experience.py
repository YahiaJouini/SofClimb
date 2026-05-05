import uuid
from datetime import date
from pydantic import BaseModel, ConfigDict

class WorkExperienceCreate(BaseModel):
    role: str
    company: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None
    company_address: str | None = None
    company_website: str | None = None
    reference_url: str | None = None
    document_url: str | None = None

class WorkExperienceUpdate(BaseModel):
    role: str | None = None
    company: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description: str | None = None
    company_address: str | None = None
    company_website: str | None = None
    reference_url: str | None = None
    document_url: str | None = None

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
    reference_url: str | None
    document_url: str | None

    model_config = ConfigDict(from_attributes=True)
