from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.schemas.skill import SkillOut, SkillBrowseOut
from app.services.skill import SkillService

router = APIRouter(tags=["Global Skills"])


async def get_skill_service(
    db: AsyncSession = Depends(get_session),
) -> SkillService:
    return SkillService(db)


@router.get("", response_model=ResponseSchema[PaginatedResponse[SkillOut]])
async def get_skills(
    params: Params = Depends(),
    search: str | None = Query(None),
    category_id: int | None = Query(None, alias="categoryId"),
    service: SkillService = Depends(get_skill_service),
):
    skills = await service.get_skills(
        params=params, search=search, category_id=category_id
    )
    return ResponseSchema(data=skills, message="Skills retrieved successfully")


@router.get(
    "/cascading-search",
    response_model=ResponseSchema[PaginatedResponse[SkillOut]],
)
async def get_skills_cascading_search(
    params: Params = Depends(),
    search: str | None = Query(None),
    parent_category_id: int = Query(..., alias="parentCategoryId"),
    service: SkillService = Depends(get_skill_service),
):
    skills = await service.get_skills_cascading_category(
        params=params,
        search=search,
        parent_category_id=parent_category_id,
    )
    return ResponseSchema(data=skills, message="Skills retrieved successfully")


@router.get(
    "/collaborator/browse",
    response_model=ResponseSchema[PaginatedResponse[SkillBrowseOut]],
)
async def get_collaborator_browse(
    params: Params = Depends(),
    search: str | None = Query(None),
    category_id: int | None = Query(None, alias="categoryId"),
    claims: Claims = Depends(require_auth()),
    service: SkillService = Depends(get_skill_service),
):
    skills = await service.get_for_collaborator_browse(
        user_id=claims.user_id,
        params=params,
        search=search,
        category_id=category_id,
    )
    return ResponseSchema(data=skills, message="Browse skills retrieved successfully")
