from pydantic import ConfigDict

from app.schemas.collaborator.collaborator import CollaboratorTinyOut as BaseOut


class CollaboratorTinyOut(BaseOut):
    current_position_title: str | None = None
    model_config = ConfigDict(from_attributes=True)
