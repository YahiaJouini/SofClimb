from pydantic import BaseModel, ConfigDict
import uuid


class CollaboratorTinyOut(BaseModel):
    """Lightweight collaborator representation for search results and references."""

    id: uuid.UUID
    first_name: str | None
    last_name: str | None
    image_url: str | None
    email: str
    current_position_title: str | None = None

    model_config = ConfigDict(from_attributes=True)
