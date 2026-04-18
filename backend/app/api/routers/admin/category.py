from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session
from app.schemas.category import CategoryOut
from app.schemas.response import ResponseSchema
from app.schemas.admin.category import (
    CategoryCreate,
    CategoryUpdate,
)
from app.services.admin.category import AdminCategoryService

router = APIRouter()


async def get_admin_category_service(
    db: AsyncSession = Depends(get_session),
) -> AdminCategoryService:
    return AdminCategoryService(db)


@router.post("/", response_model=ResponseSchema[CategoryOut])
async def create_category(
    payload: CategoryCreate,
    service: AdminCategoryService = Depends(get_admin_category_service),
):
    category = await service.create_category(payload)
    return ResponseSchema(data=category, message="Category created successfully")


@router.patch("/{category_slug}", response_model=ResponseSchema[CategoryOut])
async def update_category(
    category_slug: str,
    payload: CategoryUpdate,
    service: AdminCategoryService = Depends(get_admin_category_service),
):
    category = await service.update_category(category_slug, payload)
    return ResponseSchema(data=category, message="Category updated successfully")


@router.delete("/{category_id}", response_model=ResponseSchema)
async def delete_category(
    category_id: int,
    service: AdminCategoryService = Depends(get_admin_category_service),
):
    await service.delete_category(category_id)
    return ResponseSchema(data=None, message="Category deleted successfully")
