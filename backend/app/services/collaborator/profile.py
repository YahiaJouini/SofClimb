import io
import os
from datetime import date
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.core.exceptions import CollaboratorNotFoundException
from app.database.models.collaborator import Collaborator
from app.database.models.contact_info import ContactInformation
from app.database.models.enum import NotificationType
from app.database.models.user import User
from app.database.models.work_experience import WorkExperience
from app.schemas.collaborator.collaborator import (
    CollaboratorMeOut,
    CvOut,
    CollaboratorUpdateRequest,
    ContactInfoUpdateRequest,
)
from app.services.upload import UploadService
from app.services.notification import NotificationPaths, NotificationService


def _compute_years_of_experience(experiences: list[WorkExperience]) -> int | None:
    """Compute total years of experience from the work history array.

    Algorithm: span from the earliest start_date to the latest end_date
    (or today if any role is current / has null end_date).
    Returns None if no experiences exist.
    """
    if not experiences:
        return None

    min_start: date | None = None
    max_end: date | None = None
    has_current = False

    for exp in experiences:
        if min_start is None or exp.start_date < min_start:
            min_start = exp.start_date
        if exp.is_current or exp.end_date is None:
            has_current = True
        elif max_end is None or exp.end_date > max_end:
            max_end = exp.end_date

    if min_start is None:
        return None

    boundary = date.today() if has_current else (max_end or date.today())
    delta_days = (boundary - min_start).days
    return max(round(delta_days / 365.25), 0)


class CollaboratorProfileService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def _get_collaborator(self, user_id: UUID) -> Collaborator:
        result = await self.db.execute(
            select(Collaborator).where(Collaborator.id == user_id)
        )
        collaborator = result.scalar_one_or_none()

        if not collaborator:
            raise CollaboratorNotFoundException()

        return collaborator

    async def get_me(self, user_id: UUID) -> CollaboratorMeOut:
        result = await self.db.execute(
            select(Collaborator)
            .options(
                joinedload(Collaborator.user).joinedload(User.job_position),
                joinedload(Collaborator.user).joinedload(User.department),
                joinedload(Collaborator.contact_info),
                selectinload(Collaborator.work_experiences),
            )
            .where(Collaborator.id == user_id)
        )
        collaborator = result.scalar_one_or_none()

        if not collaborator:
            raise CollaboratorNotFoundException()

        user = collaborator.user
        contact_info = collaborator.contact_info

        return CollaboratorMeOut(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
            system_role=user.system_role,
            job_position_title=user.job_position.title if user.job_position else None,
            department_name=user.department.name if user.department else None,
            bio=collaborator.bio,
            years_of_experience=_compute_years_of_experience(collaborator.work_experiences),
            mobility_status=collaborator.mobility_status,
            cv_url=collaborator.cv_url,
            phone_number=contact_info.phone_number if contact_info else None,
            linkedin_url=contact_info.linkedin_url if contact_info else None,
            github_url=contact_info.github_url if contact_info else None,
            street=contact_info.street if contact_info else None,
            city=contact_info.city if contact_info else None,
            country=contact_info.country if contact_info else None,
        )

    async def update_me(
        self, user_id: UUID, update_data: CollaboratorUpdateRequest
    ) -> CollaboratorMeOut:
        collaborator = await self._get_collaborator(user_id)

        for key, value in update_data.model_dump(exclude_unset=True).items():
            setattr(collaborator, key, value)

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Profile updated",
            message="Your profile details were saved successfully.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.commit()
        await self.db.refresh(collaborator)

        return await self.get_me(user_id)

    async def upload_cv(self, user_id: UUID, file: UploadFile) -> CvOut:
        collaborator = await self._get_collaborator(user_id)

        contents = await file.read()
        upload_service = UploadService()

        result = upload_service.save_file(
            file_stream=io.BytesIO(contents),
            original_filename=file.filename,
            content_type=file.content_type,
            size=len(contents),
            user_id=str(user_id),
        )

        # Delete old CV file if one exists
        if collaborator.cv_url:
            old_path = collaborator.cv_url.lstrip("/")
            if os.path.exists(old_path):
                os.remove(old_path)

        collaborator.cv_url = result.url
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="CV uploaded",
            message="Your CV file was updated successfully.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.PROFILE,
        )
        await self.db.commit()
        await self.db.refresh(collaborator)

        return CvOut(cv_url=collaborator.cv_url)

    async def delete_cv(self, user_id: UUID) -> None:
        collaborator = await self._get_collaborator(user_id)

        if collaborator.cv_url:
            old_path = collaborator.cv_url.lstrip("/")
            if os.path.exists(old_path):
                os.remove(old_path)

        collaborator.cv_url = None
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="CV removed",
            message="Your CV file was removed from your profile.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.PROFILE,
        )
        await self.db.commit()

    async def update_contact_info(
        self, user_id: UUID, update_data: ContactInfoUpdateRequest
    ) -> CollaboratorMeOut:
        result = await self.db.execute(
            select(ContactInformation).where(
                ContactInformation.collaborator_id == user_id
            )
        )
        contact_info = result.scalar_one_or_none()

        if contact_info:
            for key, value in update_data.model_dump(exclude_unset=True).items():
                setattr(contact_info, key, value)
        else:
            contact_info = ContactInformation(
                collaborator_id=user_id,
                **update_data.model_dump(exclude_unset=True),
            )
            self.db.add(contact_info)

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Contact information updated",
            message="Your contact details were saved successfully.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.commit()
        return await self.get_me(user_id)
