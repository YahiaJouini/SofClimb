from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.talent_manager.category import (
    CategoryCreate,
    CategoryOut,
    CategoryTreeOut,
    CategoryUpdate,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.talent_manager.category import CategoryManagementService

router = APIRouter(tags=["HR Categories"])


async def get_category_service(
    db: AsyncSession = Depends(get_session),
) -> CategoryManagementService:
    return CategoryManagementService(db)


@router.get("/tree", response_model=ResponseSchema[PaginatedResponse[CategoryTreeOut]])
async def get_category_tree(
    params: Params = Depends(),
    search: str | None = Query(None),
    service: CategoryManagementService = Depends(get_category_service),
):
    tree = await service.get_category_tree(params=params, search=search)
    return ResponseSchema(data=tree, message="Category tree retrieved successfully")


@router.get("", response_model=ResponseSchema[PaginatedResponse[CategoryOut]])
async def get_categories(
    params: Params = Depends(),
    search: str | None = Query(None),
    service: CategoryManagementService = Depends(get_category_service),
):
    categories = await service.get_categories(params=params, search=search)
    return ResponseSchema(data=categories, message="Categories retrieved successfully")


@router.post("", response_model=ResponseSchema[CategoryOut], status_code=201)
async def create_category(
    payload: CategoryCreate,
    service: CategoryManagementService = Depends(get_category_service),
):
    category = await service.create_category(payload)
    return ResponseSchema(data=category, message="Category created successfully")


@router.patch("/{category_id}", response_model=ResponseSchema[CategoryOut])
async def update_category(
    category_id: int,
    payload: CategoryUpdate,
    service: CategoryManagementService = Depends(get_category_service),
):
    category = await service.update_category(category_id, payload)
    return ResponseSchema(data=category, message="Category updated successfully")


@router.delete("/{category_id}", response_model=ResponseSchema[None])
async def delete_category(
    category_id: int,
    service: CategoryManagementService = Depends(get_category_service),
):
    counts = await service.delete_category(category_id)
    return ResponseSchema[None](
        data=None,
        message=f"Category deleted successfully (removed {counts['deleted_subcategories']} subcategories and {counts['deleted_skills']} skills)",
    )
