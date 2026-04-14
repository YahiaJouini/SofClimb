from pydantic import BaseModel, ConfigDict
import uuid

class HROut(BaseModel):
    id: uuid.UUID
    department: str | None

    model_config = ConfigDict(from_attributes=True)
