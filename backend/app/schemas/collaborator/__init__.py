import uuid

from pydantic import BaseModel

from app.database.models.enum import SystemRole


class UpdatePrivacyRequest(BaseModel):
    is_profile_public: bool


class UpdateCvPrivacyRequest(BaseModel):
    is_cv_public: bool


class CollaboratorUpdateRequest(BaseModel):
    bio: str | None = None
    years_of_experience: int | None = None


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


class CollaboratorMeOut(BaseModel):
    # user fields
    id: uuid.UUID
    email: str
    first_name: str
    last_name: str
    image_url: str | None
    system_role: SystemRole

    # collaborator fields
    bio: str | None
    years_of_experience: int | None
    is_profile_public: bool
    cv_url: str | None
    is_cv_public: bool

    # contact info
    phone_number: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    street: str | None = None
    city: str | None = None
    country: str | None = None
