from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.database.database import get_session
from app.schemas.response import ResponseSchema
from app.schemas.admin.category import CategoryOut
from app.schemas.master_data.skills import (
    CategoryWithSkillsOut,
    SkillOut
)
from app.services.master_data.skill_read import SkillReadService

router = APIRouter()

async def get_skill_read_service(
    db: AsyncSession = Depends(get_session),
) -> SkillReadService:
    return SkillReadService(db)

@router.get("/categories", response_model=ResponseSchema[List[CategoryOut]])
async def get_categories(
    service: SkillReadService = Depends(get_skill_read_service),
):
    categories = await service.get_all_categories(include_skills=False)
    return ResponseSchema(data=categories, message="Categories retrieved successfully")

@router.get("/", response_model=ResponseSchema[List[CategoryWithSkillsOut]])
async def get_skills_grouped(
    service: SkillReadService = Depends(get_skill_read_service),
):
    categories = await service.get_all_categories(include_skills=True)
    return ResponseSchema(data=categories, message="Grouped skills retrieved successfully")

@router.get("/categories/{category_id}/skills", response_model=ResponseSchema[List[SkillOut]])
async def get_skills_by_category(
    category_id: int,
    service: SkillReadService = Depends(get_skill_read_service),
):
    skills = await service.get_skills_by_category(category_id)
    return ResponseSchema(data=skills, message="Skills retrieved successfully")
