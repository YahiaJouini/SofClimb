from __future__ import annotations


from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.collaborator import Collaborator
from app.database.models.project import ProjectRole
from app.schemas.talent_manager.collaborator import CollaboratorTinyOut


class CollaboratorProjectBaseService:
    """Shared session context and ORM lookups for collaborator project operations."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def _get_role_or_404(self, role_id: int) -> ProjectRole:
        stmt = select(ProjectRole).where(ProjectRole.id == role_id)
        result = await self.db.execute(stmt)
        role = result.scalar_one_or_none()
        if not role:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project role not found",
            )
        return role

    @staticmethod
    def _collaborator_tiny(collaborator: Collaborator | None) -> CollaboratorTinyOut | None:
        """Transforms a loaded Collaborator ORM model into a TinyOut schema."""
        if collaborator is None:
            return None
        user = collaborator.user
        position_title = user.job_position.title if user.job_position else None

        return CollaboratorTinyOut(
            id=collaborator.id,
            first_name=user.first_name,
            last_name=user.last_name,
            image_url=user.image_url,
            email=user.email,
            current_position_title=position_title,
        )

    @staticmethod
    def _collaborator_tiny_from_row(row: object) -> CollaboratorTinyOut:
        """Build CollaboratorTinyOut from a raw SQL row with user_id, first_name, last_name, image_url, email."""
        return CollaboratorTinyOut(
            id=row.user_id,  # type: ignore[attr-defined]
            first_name=row.first_name,  # type: ignore[attr-defined]
            last_name=row.last_name,  # type: ignore[attr-defined]
            image_url=row.image_url,  # type: ignore[attr-defined]
            email=row.email,  # type: ignore[attr-defined]
            current_position_title=None,
        )
