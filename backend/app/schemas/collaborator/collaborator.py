import uuid

from pydantic import BaseModel

from app.database.models.enum import SystemRole, MobilityStatus


class UpdateCvPrivacyRequest(BaseModel):
    is_cv_public: bool


class CollaboratorUpdateRequest(BaseModel):
    bio: str | None = None
    years_of_experience: int | None = None
    mobility_status: MobilityStatus | None = None


class ContactInfoUpdateRequest(BaseModel):
    phone_number: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    street: str | None = None
    city: str | None = None
    country: str | None = None


class CvOut(BaseModel):
    cv_url: str | None
    is_cv_public: bool


class ManagerOut(BaseModel):
    first_name: str | None
    last_name: str | None
    image_url: str | None


class CollaboratorMeOut(BaseModel):
    # user fields
    id: uuid.UUID
    email: str
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole

    # collaborator fields
    bio: str | None
    years_of_experience: int | None
    mobility_status: MobilityStatus | None
    is_public: bool
    cv_url: str | None
    is_cv_public: bool

    # manager
    manager: ManagerOut | None = None

    # contact info
    phone_number: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    street: str | None = None
    city: str | None = None
    country: str | None = None


class CollaboratorTinyOut(BaseModel):
    id: uuid.UUID
    email: str
    first_name: str | None
    last_name: str | None
    image_url: str | None
