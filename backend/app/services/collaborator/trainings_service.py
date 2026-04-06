from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import CollaboratorNotFoundException, ResourceNotFoundException
from app.database.models.collaborator import Collaborator
from app.database.models.training import Training
from app.schemas.collaborator.training import TrainingCreate, TrainingUpdate

class TrainingService:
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

    async def get_all(self, user_id: UUID) -> list[Training]:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(Training).where(Training.collaborator_id == collaborator.id)
        )
        return list(result.scalars().all())

    async def add_one(self, user_id: UUID, data: TrainingCreate) -> Training:
        collaborator = await self._get_collaborator(user_id)
        new_training = Training(
            collaborator_id=collaborator.id,
            **data.model_dump()
        )
        self.db.add(new_training)
        await self.db.commit()
        await self.db.refresh(new_training)
        return new_training

    async def update_one(self, user_id: UUID, trn_id: UUID, data: TrainingUpdate) -> Training:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(Training).where(
                Training.id == trn_id,
                Training.collaborator_id == collaborator.id
            )
        )
        training = result.scalar_one_or_none()
        if not training:
            raise ResourceNotFoundException(detail="Training not found")

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(training, key, value)

        await self.db.commit()
        await self.db.refresh(training)
        return training

    async def delete_one(self, user_id: UUID, trn_id: UUID) -> None:
        collaborator = await self._get_collaborator(user_id)
        result = await self.db.execute(
            select(Training).where(
                Training.id == trn_id,
                Training.collaborator_id == collaborator.id
            )
        )
        training = result.scalar_one_or_none()
        if not training:
            raise ResourceNotFoundException(detail="Training not found")

        await self.db.delete(training)
        await self.db.commit()
