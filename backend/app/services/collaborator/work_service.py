from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import CollaboratorNotFoundException, ResourceNotFoundException
from app.database.models.collaborator import Collaborator
from app.database.models.work_experience import WorkExperience
from app.schemas.collaborator.work_experience import WorkExperienceCreate, WorkExperienceUpdate

class WorkExperienceService:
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

    async def get_all(self, user_id: UUID) -> list[WorkExperience]:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(WorkExperience).where(WorkExperience.collaborator_id == collaborator.id)
        )
        return list(result.scalars().all())

    async def add_one(self, user_id: UUID, data: WorkExperienceCreate) -> WorkExperience:
        collaborator = await self._get_collaborator(user_id)
        new_experience = WorkExperience(
            collaborator_id=collaborator.id,
            **data.model_dump()
        )
        self.db.add(new_experience)
        await self.db.commit()
        await self.db.refresh(new_experience)
        return new_experience

    async def update_one(self, user_id: UUID, exp_id: UUID, data: WorkExperienceUpdate) -> WorkExperience:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(WorkExperience).where(
                WorkExperience.id == exp_id,
                WorkExperience.collaborator_id == collaborator.id
            )
        )
        experience = result.scalar_one_or_none()
        if not experience:
            raise ResourceNotFoundException(detail="Work experience not found")

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(experience, key, value)

        await self.db.commit()
        await self.db.refresh(experience)
        return experience

    async def delete_one(self, user_id: UUID, exp_id: UUID) -> None:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(WorkExperience).where(
                WorkExperience.id == exp_id,
                WorkExperience.collaborator_id == collaborator.id
            )
        )
        experience = result.scalar_one_or_none()
        if not experience:
            raise ResourceNotFoundException(detail="Work experience not found")

        await self.db.delete(experience)
        await self.db.commit()
