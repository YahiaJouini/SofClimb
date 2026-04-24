from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.hr_admin.skills import SkillCreate, SkillUpdate
from app.schemas.response import ResponseSchema
from app.schemas.skill import SkillOut
from app.services.hr_admin.skill_management import SkillManagementService


router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> SkillManagementService:
    return SkillManagementService(db)


@router.post("", response_model=ResponseSchema[SkillOut])
async def add_skill(
    payload: SkillCreate,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    skill = await service.create_skill(payload, claims)
    return ResponseSchema(
        data=SkillOut.model_validate(skill), message="Skill added successfully"
    )


@router.post("/{skill_id}", response_model=ResponseSchema[SkillOut])
async def update_skill(
    payload: SkillUpdate,
    skill_id: int,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    skill = await service.update_skill(skill_id, payload, claims)
    return ResponseSchema(
        data=SkillOut.model_validate(skill), message="Skill updated successfully"
    )


@router.delete("/{skill_id}", response_model=ResponseSchema[None])
async def delete_skill(
    skill_id: int,
    claims: Claims = Depends(require_auth()),
    service: SkillManagementService = Depends(get_service),
):
    await service.delete_skill(skill_id, claims)
    return ResponseSchema[None](data=None, message="Skill deleted successfully")
