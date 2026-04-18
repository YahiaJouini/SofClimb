from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.collaborator.skills import (
    AddSkillsRequest,
    RemoveSkillsRequest,
    UpdateProficiencyRequest,
    UserSkillOut,
)
from app.services.collaborator.skills import CollaboratorSkillsService

router = APIRouter()


async def get_collaborator_skills_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorSkillsService:
    return CollaboratorSkillsService(db)


@router.get("/", response_model=ResponseSchema[list[UserSkillOut]])
async def get_my_skills(
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    skills = await service.get_skills(claims.user_id)
    return ResponseSchema(data=skills, message="Skills retrieved successfully")


@router.post("/", response_model=ResponseSchema[list[UserSkillOut]])
async def add_skills(
    payload: AddSkillsRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    skills = await service.add_skills(claims.user_id, payload.skill_slugs)
    return ResponseSchema(data=skills, message="Skills added successfully")


@router.patch("/{skill_slug}", response_model=ResponseSchema[UserSkillOut])
async def update_skill_proficiency(
    skill_slug: str,
    payload: UpdateProficiencyRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    skill = await service.update_proficiency(
        claims.user_id, skill_slug, payload.proficiency_level
    )
    return ResponseSchema(data=skill, message="Skill proficiency updated successfully")


@router.delete("/", response_model=ResponseSchema)
async def remove_skills(
    payload: RemoveSkillsRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    await service.remove_skills(claims.user_id, payload.skill_slugs)
    return ResponseSchema(data=None, message="Skills removed successfully")
