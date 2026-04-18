from fastapi import APIRouter, Depends
from fastapi_pagination import Page, Params
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database.database import get_session
from app.schemas.category import CategoryTreeOut
from app.schemas.response import ResponseSchema
from app.schemas.skill import SkillOut
from app.services.category import CategoryService

router = APIRouter()


async def get_category_service(
    db: AsyncSession = Depends(get_session),
) -> CategoryService:
    return CategoryService(db)


@router.get("", response_model=ResponseSchema[List[CategoryTreeOut]])
async def get_categories(
    count_skills: bool = False,
    service: CategoryService = Depends(get_category_service),
):
    categories = await service.get_categories(
        count_skills=count_skills,
    )
    return ResponseSchema(data=categories, message="Categories retrieved successfully")


@router.get("/{category_slug}/skills", response_model=ResponseSchema[Page[SkillOut]])
async def get_skills_by_category(
    category_slug: str,
    service: CategoryService = Depends(get_category_service),
    params: Params = Depends(),
):
    category_skills = await service.get_category_skills(category_slug, params)
    return ResponseSchema(
        data=category_skills, message="Category Skills retrieved successfully"
    )
