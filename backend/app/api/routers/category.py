from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Union
from app.database.database import get_session
from app.schemas.category import CategoryOut, CategoryWithSkillsOut
from app.schemas.response import ResponseSchema
from app.services.category import CategoryService

router = APIRouter()


async def get_category_service(
    db: AsyncSession = Depends(get_session),
) -> CategoryService:
    return CategoryService(db)


@router.get(
    "", response_model=ResponseSchema[List[Union[CategoryWithSkillsOut, CategoryOut]]]
)
async def get_categories(
    count_skills: bool = False,
    include_skills: bool = False,
    service: CategoryService = Depends(get_category_service),
):
    categories = await service.get_categories(
        count_skills=count_skills,
        include_skills=include_skills,
    )
    return ResponseSchema(data=categories, message="Categories retrieved successfully")


@router.get("/skills", response_model=ResponseSchema[List[CategoryWithSkillsOut]])
async def get_categories_with_skills(
    service: CategoryService = Depends(get_category_service),
):
    categories = await service.get_categories(include_skills=True)
    return ResponseSchema(
        data=categories, message="Categories with skills retrieved successfully"
    )


@router.get("/{category_id}/skills", response_model=ResponseSchema[List[CategoryOut]])
async def get_skills_by_category(
    category_id: int,
    service: CategoryService = Depends(get_category_service),
):
    category_skills = await service.get_category_skills(category_id)
    return ResponseSchema(
        data=category_skills, message="Category Skills retrieved successfully"
    )
