from uuid import UUID
from sqlalchemy import select, desc, nulls_first
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import ResourceNotFoundException
from app.database.models.enum import NotificationType
from app.database.models.work_experience import WorkExperience
from app.database.models.attachment import Attachment
from app.schemas.collaborator.work_experience import (
    WorkExperienceCreate,
    WorkExperienceUpdate,
)
from app.services.notification import NotificationPaths, NotificationService


class WorkExperienceService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all(self, user_id: UUID) -> list[WorkExperience]:
        result = await self.db.execute(
            select(WorkExperience)
            .where(WorkExperience.collaborator_id == user_id)
            .order_by(
                nulls_first(desc(WorkExperience.end_date)),
                desc(WorkExperience.start_date),
            )
        )
        return list(result.scalars().all())

    async def add_one(
        self, user_id: UUID, data: WorkExperienceCreate
    ) -> WorkExperience:
        data_dict = data.model_dump()
        attachments_data = data_dict.pop("attachments", []) or []
        
        new_experience = WorkExperience(collaborator_id=user_id, **data_dict)
        for att in attachments_data:
            new_experience.attachments.append(Attachment(**att))
            
        self.db.add(new_experience)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Work experience added",
            message="You added a work experience entry to your profile.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.PROFILE,
        )
        await self.db.commit()
        await self.db.refresh(new_experience)
        return new_experience

    async def update_one(
        self, user_id: UUID, exp_id: UUID, data: WorkExperienceUpdate
    ) -> WorkExperience:
        result = await self.db.execute(
            select(WorkExperience).where(
                WorkExperience.id == exp_id, WorkExperience.collaborator_id == user_id
            )
        )
        experience = result.scalar_one_or_none()
        if not experience:
            raise ResourceNotFoundException(detail="Work experience not found")

        data_dict = data.model_dump(exclude_unset=True)
        if "attachments" in data_dict:
            attachments_data = data_dict.pop("attachments")
            experience.attachments = [Attachment(**att) for att in attachments_data] if attachments_data else []

        for key, value in data_dict.items():
            setattr(experience, key, value)

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Work experience updated",
            message="You updated a work experience entry on your profile.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.commit()
        await self.db.refresh(experience)
        return experience

    async def delete_one(self, user_id: UUID, exp_id: UUID) -> None:
        result = await self.db.execute(
            select(WorkExperience).where(
                WorkExperience.id == exp_id, WorkExperience.collaborator_id == user_id
            )
        )
        experience = result.scalar_one_or_none()
        if not experience:
            raise ResourceNotFoundException(detail="Work experience not found")

        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Work experience removed",
            message="You removed a work experience entry from your profile.",
            notif_type=NotificationType.WARNING,
            reference_url=NotificationPaths.PROFILE,
        )

        await self.db.delete(experience)
        await self.db.commit()
