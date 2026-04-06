from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import CollaboratorNotFoundException, ResourceNotFoundException
from app.database.models.collaborator import Collaborator
from app.database.models.certification import Certification
from app.schemas.collaborator.certification import CertificationCreate, CertificationUpdate

class CertificationService:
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

    async def get_all(self, user_id: UUID) -> list[Certification]:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(Certification).where(Certification.collaborator_id == collaborator.id)
        )
        return list(result.scalars().all())

    async def add_one(self, user_id: UUID, data: CertificationCreate) -> Certification:
        collaborator = await self._get_collaborator(user_id)
        new_certification = Certification(
            collaborator_id=collaborator.id,
            **data.model_dump()
        )
        self.db.add(new_certification)
        await self.db.commit()
        await self.db.refresh(new_certification)
        return new_certification

    async def update_one(self, user_id: UUID, cert_id: UUID, data: CertificationUpdate) -> Certification:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(Certification).where(
                Certification.id == cert_id,
                Certification.collaborator_id == collaborator.id
            )
        )
        certification = result.scalar_one_or_none()
        if not certification:
            raise ResourceNotFoundException(detail="Certification not found")

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(certification, key, value)

        await self.db.commit()
        await self.db.refresh(certification)
        return certification

    async def delete_one(self, user_id: UUID, cert_id: UUID) -> None:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(Certification).where(
                Certification.id == cert_id,
                Certification.collaborator_id == collaborator.id
            )
        )
        certification = result.scalar_one_or_none()
        if not certification:
            raise ResourceNotFoundException(detail="Certification not found")

        await self.db.delete(certification)
        await self.db.commit()
