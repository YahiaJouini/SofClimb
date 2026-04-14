from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.database.database import get_session
from app.schemas.response import ResponseSchema
from app.schemas.skill import SkillOut
from app.services.skill import SkillService


router = APIRouter()


async def get_skill_service(
    db: AsyncSession = Depends(get_session),
) -> SkillService:
    return SkillService(db)


@router.get("/", response_model=ResponseSchema[List[SkillOut]])
async def get_skills(
    service: SkillService = Depends(get_skill_service),
):
    categories = await service.get_skills()
    return ResponseSchema(data=categories, message="Skills retrieved successfully")
