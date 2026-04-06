import uuid
from datetime import date
from pydantic import BaseModel, ConfigDict

class TrainingCreate(BaseModel):
    title: str
    location: str | None = None
    start_date: date
    end_date: date | None = None
    description: str | None = None

class TrainingUpdate(BaseModel):
    title: str | None = None
    location: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    description: str | None = None

class TrainingOut(BaseModel):
    id: uuid.UUID
    collaborator_id: uuid.UUID
    title: str
    location: str | None
    start_date: date
    end_date: date | None
    description: str | None

    model_config = ConfigDict(from_attributes=True)
