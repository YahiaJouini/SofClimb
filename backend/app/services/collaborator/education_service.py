from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import CollaboratorNotFoundException, ResourceNotFoundException
from app.database.models.collaborator import Collaborator
from app.database.models.education import Education
from app.schemas.collaborator.education import EducationCreate, EducationUpdate

class EducationService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all(self, user_id: UUID) -> list[Education]:
        result = await self.db.execute(
            select(Education).where(Education.collaborator_id == user_id)
        )
        return list(result.scalars().all())

    async def add_one(self, user_id: UUID, data: EducationCreate) -> Education:
        new_education = Education(
            collaborator_id=user_id,
            **data.model_dump()
        )
        self.db.add(new_education)
        await self.db.commit()
        await self.db.refresh(new_education)
        return new_education

    async def update_one(self, user_id: UUID, edu_id: UUID, data: EducationUpdate) -> Education:
        result = await self.db.execute(
            select(Education).where(
                Education.id == edu_id,
                Education.collaborator_id == user_id
            )
        )
        education = result.scalar_one_or_none()
        if not education:
            raise ResourceNotFoundException(detail="Education not found")

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(education, key, value)

        await self.db.commit()
        await self.db.refresh(education)
        return education

    async def delete_one(self, user_id: UUID, edu_id: UUID) -> None:
        result = await self.db.execute(
            select(Education).where(
                Education.id == edu_id,
                Education.collaborator_id == user_id
            )
        )
        education = result.scalar_one_or_none()
        if not education:
            raise ResourceNotFoundException(detail="Education not found")

        await self.db.delete(education)
        await self.db.commit()
