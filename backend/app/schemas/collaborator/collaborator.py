import uuid

from pydantic import BaseModel

from app.database.models.enum import SystemRole, MobilityStatus


class CollaboratorUpdateRequest(BaseModel):
    bio: str | None = None
    mobility_status: MobilityStatus | None = None
    cv_url: str | None = None


class ContactInfoUpdateRequest(BaseModel):
    phone_number: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    street: str | None = None
    city: str | None = None
    country: str | None = None


class CvOut(BaseModel):
    cv_url: str | None


class CollaboratorMeOut(BaseModel):
    # user fields
    id: uuid.UUID
    email: str
    first_name: str | None
    last_name: str | None
    image_url: str | None
    system_role: SystemRole

    # organizational context
    job_position_title: str | None = None
    department_name: str | None = None

    # collaborator fields
    bio: str | None
    years_of_experience: int | None
    mobility_status: MobilityStatus | None
    cv_url: str | None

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
