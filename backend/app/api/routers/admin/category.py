from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi_pagination import Page, Params

from app.database.database import get_session
from app.schemas.response import ResponseSchema
from app.schemas.admin.category import (
    CategoryCreate,
    CategoryUpdate,
    AdminCategoryOut
)
from app.services.admin.category import AdminCategoryService

router = APIRouter()

async def get_admin_category_service(
    db: AsyncSession = Depends(get_session),
) -> AdminCategoryService:
    return AdminCategoryService(db)

@router.get("", response_model=ResponseSchema[Page[AdminCategoryOut]])
async def get_categories(
    search: str | None = None,
    service: AdminCategoryService = Depends(get_admin_category_service),
    params: Params = Depends(),
):
    categories = await service.get_admin_categories(params, search)
    return ResponseSchema(data=categories, message="Categories retrieved successfully")

@router.post("", response_model=ResponseSchema[AdminCategoryOut])
async def create_category(
    payload: CategoryCreate,
    service: AdminCategoryService = Depends(get_admin_category_service),
):
    category = await service.create_category(payload)
    return ResponseSchema(data=category, message="Category created successfully")

@router.patch("/{category_id}", response_model=ResponseSchema[AdminCategoryOut])
async def update_category(
    category_id: int,
    payload: CategoryUpdate,
    service: AdminCategoryService = Depends(get_admin_category_service),
):
    category = await service.update_category(category_id, payload)
    return ResponseSchema(data=category, message="Category updated successfully")

@router.delete("/{category_id}", response_model=ResponseSchema[None])
async def delete_category(
    category_id: int,
    service: AdminCategoryService = Depends(get_admin_category_service),
):
    await service.delete_category(category_id)
    return ResponseSchema[None](data=None, message="Category deleted successfully")
