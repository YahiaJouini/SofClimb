from fastapi import APIRouter, Depends
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.schemas.collaborator.skill import (
    AddSkillsRequest,
    CollaboratorSkillOut,
    RemoveSkillsRequest,
    UpdateProficiencyRequest,
)
from app.services.collaborator.skill import CollaboratorSkillsService

router = APIRouter()


async def get_collaborator_skills_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorSkillsService:
    return CollaboratorSkillsService(db)


@router.get("", response_model=ResponseSchema[PaginatedResponse[CollaboratorSkillOut]])
async def get_my_skills(
    category_id: int | None = None,
    search: str | None = None,
    params: Params = Depends(),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    skills = await service.get_skills(
        claims.user_id,
        params=params,
        category_id=category_id,
        search=search,
    )
    return ResponseSchema(data=skills, message="Skills retrieved successfully")


@router.post("", response_model=ResponseSchema[list[CollaboratorSkillOut]])
async def add_skills(
    payload: AddSkillsRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    skills = await service.add_skills(claims.user_id, payload)
    return ResponseSchema(data=skills, message="Skills added successfully")


@router.patch("/{skill_id}", response_model=ResponseSchema[CollaboratorSkillOut])
async def update_skill_proficiency(
    skill_id: int,
    payload: UpdateProficiencyRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    skill = await service.update_proficiency(claims.user_id, skill_id, payload)
    return ResponseSchema(data=skill, message="Skill proficiency updated successfully")


@router.delete("", response_model=ResponseSchema[None])
async def remove_skills(
    payload: RemoveSkillsRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorSkillsService = Depends(get_collaborator_skills_service),
):
    await service.remove_skills(claims.user_id, payload)
    return ResponseSchema[None](data=None, message="Skills removed successfully")
