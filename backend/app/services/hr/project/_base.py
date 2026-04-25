from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.collaborator import Collaborator
from app.database.models.project import ProjectRole
from app.schemas.hr.collaborator import CollaboratorTinyOut


class HRProjectBaseService:
    """Base service providing shared session context and common ORM lookups."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def _get_collaborator_or_404(
        self, collaborator_id: uuid.UUID
    ) -> Collaborator:
        stmt = select(Collaborator).where(Collaborator.id == collaborator_id)
        result = await self.db.execute(stmt)
        collaborator = result.scalar_one_or_none()
        if not collaborator:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Collaborator not found",
            )
        return collaborator

    async def _get_role_or_404(self, role_id: int) -> ProjectRole:
        stmt = select(ProjectRole).where(ProjectRole.id == role_id)
        result = await self.db.execute(stmt)
        role = result.scalar_one_or_none()
        if not role:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Project role not found"
            )
        return role

    @staticmethod
    def _collaborator_tiny(collaborator: Collaborator) -> CollaboratorTinyOut:
        """Transforms a loaded Collaborator ORM model into a TinyOut schema."""
        user = collaborator.user
        position_title = None
        if collaborator.current_position:
            position_title = collaborator.current_position.title

        return CollaboratorTinyOut(
            id=collaborator.id,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
            email=user.email,
            current_position_title=position_title,
        )
