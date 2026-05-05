from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
import uuid
from app.database.models.enum import NotificationType

class NotificationCreate(BaseModel):
    user_id: uuid.UUID
    title: str
    message: str
    type: NotificationType = NotificationType.INFO
    reference_url: str | None = None

class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: uuid.UUID
    title: str
    message: str
    type: NotificationType
    is_read: bool
    reference_url: str | None
    created_at: datetime

class NotificationGroup(BaseModel):
    Today: list[NotificationResponse] = Field(default_factory=list)
    Yesterday: list[NotificationResponse] = Field(default_factory=list)
    Older: list[NotificationResponse] = Field(default_factory=list)

class NotificationDropdownResponse(BaseModel):
    unread_count: int
    groups: NotificationGroup
