import uuid
from datetime import date
from pydantic import BaseModel, ConfigDict

class EducationCreate(BaseModel):
    degree: str
    institution: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description: str | None = None
    reference_url: str | None = None
    document_url: str | None = None

class EducationUpdate(BaseModel):
    degree: str | None = None
    institution: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description: str | None = None
    reference_url: str | None = None
    document_url: str | None = None

class EducationOut(BaseModel):
    id: uuid.UUID
    collaborator_id: uuid.UUID
    degree: str
    institution: str
    start_date: date
    end_date: date | None
    is_current: bool
    description: str | None
    reference_url: str | None
    document_url: str | None

    model_config = ConfigDict(from_attributes=True)
