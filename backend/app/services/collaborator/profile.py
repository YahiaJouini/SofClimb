import io
import os
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.core.exceptions import CollaboratorNotFoundException
from app.database.models.collaborator import Collaborator
from app.database.models.contact_info import ContactInformation
from app.schemas.collaborator.collaborator import (
    CollaboratorMeOut,
    CvOut,
    CollaboratorUpdateRequest,
    ContactInfoUpdateRequest,
    ManagerOut,
)
from app.services.upload import UploadService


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
                joinedload(Collaborator.user),
                joinedload(Collaborator.contact_info),
                joinedload(Collaborator.manager),
            )
            .where(Collaborator.id == user_id)
        )
        collaborator = result.scalar_one_or_none()

        if not collaborator:
            raise CollaboratorNotFoundException()

        user = collaborator.user
        contact_info = collaborator.contact_info
        manager = collaborator.manager

        return CollaboratorMeOut(
            id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
            system_role=user.system_role,
            bio=collaborator.bio,
            years_of_experience=collaborator.years_of_experience,
            mobility_status=collaborator.mobility_status,
            is_public=user.is_public,
            cv_url=collaborator.cv_url,
            is_cv_public=collaborator.is_cv_public,
            manager=ManagerOut(
                first_name=manager.first_name,
                last_name=manager.last_name,
                image_url=manager.image_url,
            )
            if manager
            else None,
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
        await self.db.commit()
        await self.db.refresh(collaborator)

        return CvOut(
            cv_url=collaborator.cv_url,
            is_cv_public=collaborator.is_cv_public,
        )

    async def delete_cv(self, user_id: UUID) -> None:
        collaborator = await self._get_collaborator(user_id)

        if collaborator.cv_url:
            old_path = collaborator.cv_url.lstrip("/")
            if os.path.exists(old_path):
                os.remove(old_path)

        collaborator.cv_url = None
        await self.db.commit()

    async def update_cv_privacy(self, user_id: UUID, is_cv_public: bool) -> CvOut:
        collaborator = await self._get_collaborator(user_id)

        collaborator.is_cv_public = is_cv_public
        await self.db.commit()
        await self.db.refresh(collaborator)

        return CvOut(
            cv_url=collaborator.cv_url,
            is_cv_public=collaborator.is_cv_public,
        )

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

        await self.db.commit()
        return await self.get_me(user_id)
