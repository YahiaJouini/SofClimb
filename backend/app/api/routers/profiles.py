"""Shared profile router — accessible by any authenticated user (COLLABORATOR, TALENT_MANAGER, ADMIN)."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.talent_manager.collaborator import CollaboratorProfileOut, ProfilePreviewOut
from app.schemas.response import ResponseSchema
from app.services.talent_manager.collaborator import CollaboratorManagementService

router = APIRouter(tags=["Profiles"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorManagementService:
    return CollaboratorManagementService(db)


@router.get(
    "/{collaborator_id}",
    response_model=ResponseSchema[CollaboratorProfileOut],
)
async def get_profile(
    collaborator_id: uuid.UUID,
    service: CollaboratorManagementService = Depends(get_service),
):
    """Full collaborator profile — viewable by any authenticated user."""
    profile = await service.get_collaborator_profile(collaborator_id)
    return ResponseSchema(data=profile, message="Profile retrieved")


@router.get(
    "/{collaborator_id}/tiny",
    response_model=ResponseSchema[ProfilePreviewOut],
)
async def get_profile_tiny(
    collaborator_id: uuid.UUID,
    service: CollaboratorManagementService = Depends(get_service),
):
    """Brief collaborator preview — for popup dialogs."""
    tiny = await service.get_collaborator_tiny(collaborator_id)
    return ResponseSchema(data=tiny, message="Profile preview retrieved")
