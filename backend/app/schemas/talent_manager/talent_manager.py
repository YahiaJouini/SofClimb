from pydantic import BaseModel, ConfigDict
import uuid

class TalentManagerOut(BaseModel):
    id: uuid.UUID
    department: str | None

    model_config = ConfigDict(from_attributes=True)
