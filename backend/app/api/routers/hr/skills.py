from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, Field

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.hr.skill import HRSkillOut, SkillCreate, SkillUpdate
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.hr.skill import SkillManagementService

router = APIRouter(tags=["HR Skills Management"])


class DeleteMultipleSkillsRequest(BaseModel):
    skill_ids: list[int] = Field(..., min_length=1)


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> SkillManagementService:
    return SkillManagementService(db)


@router.get("", response_model=ResponseSchema[PaginatedResponse[HRSkillOut]])
async def list_skills(
    params: Params = Depends(),
    search: str | None = Query(None),
    category_id: int | None = Query(None),
    service: SkillManagementService = Depends(get_service),
):
    skills = await service.list_skills(
        params=params, search=search, category_id=category_id
    )
    return ResponseSchema(data=skills, message="Skills retrieved successfully")


@router.post("", response_model=ResponseSchema[HRSkillOut], status_code=201)
async def create_skill(
    payload: SkillCreate,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    # Service strictly returns HRSkillOut, no validation parsing needed
    skill = await service.create_skill(payload, claims)
    return ResponseSchema(data=skill, message="Skill created successfully")


@router.patch("/{skill_id}", response_model=ResponseSchema[HRSkillOut])
async def update_skill(
    skill_id: int,
    payload: SkillUpdate,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    skill = await service.update_skill(skill_id, payload, claims)
    return ResponseSchema(data=skill, message="Skill updated successfully")


@router.delete("/{skill_id}", response_model=ResponseSchema[None])
async def delete_skill(
    skill_id: int,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    await service.delete_skill(skill_id, claims)
    return ResponseSchema[None](data=None, message="Skill deleted successfully")


@router.post("/bulk-delete", response_model=ResponseSchema[None])
async def delete_multiple_skills(
    payload: DeleteMultipleSkillsRequest,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    await service.delete_multiple_skills(payload.skill_ids, claims)
    return ResponseSchema[None](data=None, message="Skills deleted successfully")
