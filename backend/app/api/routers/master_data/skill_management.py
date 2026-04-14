from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.api.dependencies.auth import require_auth
from app.database.models.enum import SystemRole
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.master_data.skills import SkillCreate, SkillUpdate, SkillOut
from app.services.master_data.skill_management import SkillManagementService

router = APIRouter()


async def get_skill_management_service(
    db: AsyncSession = Depends(get_session),
) -> SkillManagementService:
    return SkillManagementService(db)


@router.post("/", response_model=ResponseSchema[SkillOut])
async def create_skill(
    payload: SkillCreate,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_skill_management_service),
):
    skill = await service.create_skill(payload, requester_role=claims.system_role)
    return ResponseSchema(data=skill, message="Skill created successfully")


@router.patch("/{skill_id}", response_model=ResponseSchema[SkillOut])
async def update_skill(
    skill_id: int,
    payload: SkillUpdate,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_skill_management_service),
):
    skill = await service.update_skill(
        skill_id, payload, requester_role=claims.system_role
    )
    return ResponseSchema(data=skill, message="Skill updated successfully")


@router.delete("/{skill_id}", response_model=ResponseSchema)
async def delete_skill(
    skill_id: int,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_skill_management_service),
):
    await service.delete_skill(skill_id, requester_role=claims.system_role)
    return ResponseSchema(data=None, message="Skill deleted successfully")
