from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.database.database import get_session
from app.schemas.response import ResponseSchema
from app.schemas.skill import SkillOut
from app.services.skill import SkillService


from fastapi_pagination import Page, Params

from app.api.dependencies.auth import require_auth
from app.schemas.auth import Claims
from app.schemas.collaborator.skills import UserSkillOut

router = APIRouter()

async def get_skill_service(
    db: AsyncSession = Depends(get_session),
) -> SkillService:
    return SkillService(db)

@router.get("", response_model=ResponseSchema[Page[SkillOut]])
async def get_skills(
    category_slug: str | None = None,
    service: SkillService = Depends(get_skill_service),
    params: Params = Depends(),
):
    skills = await service.get_skills(params, category_slug)
    return ResponseSchema(data=skills, message="Skills retrieved successfully")

@router.get("/collaborator", response_model=ResponseSchema[dict[str, list[UserSkillOut]]])
async def get_collaborator_skills(
    claims: Claims = Depends(require_auth()),
    service: SkillService = Depends(get_skill_service),
):
    skills = await service.get_collaborator(claims.user_id)
    return ResponseSchema(data=skills, message="Collaborator skills retrieved successfully")

@router.get("/collaborator/browse", response_model=ResponseSchema[Page[SkillOut]])
async def get_collaborator_browse(
    category_slug: str | None = None,
    claims: Claims = Depends(require_auth()),
    service: SkillService = Depends(get_skill_service),
    params: Params = Depends(),
):
    skills = await service.get_for_collaborator_browse(claims.user_id, params, category_slug)
    return ResponseSchema(data=skills, message="Browse skills retrieved successfully")
