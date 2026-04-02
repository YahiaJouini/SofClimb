from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.skill import SkillOut
from app.schemas.response import ResponseSchema
from app.services.skill import SkillService

router = APIRouter()


async def get_skill_service(db: AsyncSession = Depends(get_session)) -> SkillService:
    return SkillService(db)


@router.get("/", response_model=ResponseSchema[list[SkillOut]])
async def get_master_skills(service: SkillService = Depends(get_skill_service)):
    skills = await service.get_all_master_skills()
    data = [
        SkillOut(id=skill.id, name=skill.name, category_id=skill.category_id)
        for skill in skills
    ]
    return ResponseSchema(data=data, message="Skills retrieved successfully")
