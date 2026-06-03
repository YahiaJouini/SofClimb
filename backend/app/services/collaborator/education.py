from uuid import UUID
from sqlalchemy import select, desc, nulls_first
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import ResourceNotFoundException
from app.database.models.enum import NotificationType
from app.database.models.education import Education
from app.database.models.attachment import Attachment
from app.schemas.collaborator.education import EducationCreate, EducationUpdate
from app.services.notification import NotificationPaths, NotificationService


class EducationService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all(self, user_id: UUID) -> list[Education]:
        result = await self.db.execute(
            select(Education)
            .where(Education.collaborator_id == user_id)
            .order_by(
                nulls_first(desc(Education.end_date)),
                desc(Education.start_date),
            )
        )
        return list(result.scalars().all())

    async def add_one(self, user_id: UUID, data: EducationCreate) -> Education:
        data_dict = data.model_dump()
        attachments_data = data_dict.pop("attachments", []) or []
        
        new_education = Education(collaborator_id=user_id, **data_dict)
        for att in attachments_data:
            new_education.attachments.append(Attachment(**att))
            
        self.db.add(new_education)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Education record added",
            message="You added an education entry to your profile.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.PROFILE,
        )
        await self.db.commit()
        await self.db.refresh(new_education)
        return new_education

    async def update_one(
        self, user_id: UUID, edu_id: UUID, data: EducationUpdate
    ) -> Education:
        result = await self.db.execute(
            select(Education).where(
                Education.id == edu_id, Education.collaborator_id == user_id
            )
        )
        education = result.scalar_one_or_none()
        if not education:
            raise ResourceNotFoundException(detail="Education not found")

        data_dict = data.model_dump(exclude_unset=True)
        if "attachments" in data_dict:
            attachments_data = data_dict.pop("attachments")
            education.attachments = [Attachment(**att) for att in attachments_data] if attachments_data else []

        for key, value in data_dict.items():
            setattr(education, key, value)

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Education record updated",
            message="You updated an education entry on your profile.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.commit()
        await self.db.refresh(education)
        return education

    async def delete_one(self, user_id: UUID, edu_id: UUID) -> None:
        result = await self.db.execute(
            select(Education).where(
                Education.id == edu_id, Education.collaborator_id == user_id
            )
        )
        education = result.scalar_one_or_none()
        if not education:
            raise ResourceNotFoundException(detail="Education not found")

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Education record removed",
            message="You removed an education entry from your profile.",
            notif_type=NotificationType.WARNING,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.delete(education)
        await self.db.commit()
