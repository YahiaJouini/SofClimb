from uuid import UUID

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.talent_manager.training_catalog import (
    EnrollmentOut,
    EnrollmentReviewRequest,
    TrainingCatalogCreate,
    TrainingCatalogOut,
    TrainingCatalogUpdate,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.talent_manager.training_catalog import TrainingCatalogManagementService

router = APIRouter(tags=["HR Training Catalog"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> TrainingCatalogManagementService:
    return TrainingCatalogManagementService(db)


# ── Catalog CRUD ─────────────────────────────────────────────


@router.get("", response_model=ResponseSchema[PaginatedResponse[TrainingCatalogOut]])
async def list_catalog(
    params: Params = Depends(),
    search: str | None = Query(None),
    category_id: int | None = Query(None),
    training_type: str | None = Query(None),
    service: TrainingCatalogManagementService = Depends(get_service),
):
    result = await service.list_catalog(
        params=params,
        search=search,
        category_id=category_id,
        training_type=training_type,
    )
    return ResponseSchema(data=result, message="Training catalog retrieved")


@router.post("", response_model=ResponseSchema[TrainingCatalogOut], status_code=201)
async def create_catalog(
    payload: TrainingCatalogCreate,
    claims: Claims = Depends(require_auth()),
    service: TrainingCatalogManagementService = Depends(get_service),
):
    catalog = await service.create_catalog(payload, claims)
    return ResponseSchema(data=catalog, message="Training catalog item created")


@router.patch("/{catalog_id}", response_model=ResponseSchema[TrainingCatalogOut])
async def update_catalog(
    catalog_id: UUID,
    payload: TrainingCatalogUpdate,
    claims: Claims = Depends(require_auth()),
    service: TrainingCatalogManagementService = Depends(get_service),
):
    catalog = await service.update_catalog(catalog_id, payload, claims)
    return ResponseSchema(data=catalog, message="Training catalog item updated")


@router.delete("/{catalog_id}", response_model=ResponseSchema[None])
async def delete_catalog(
    catalog_id: UUID,
    service: TrainingCatalogManagementService = Depends(get_service),
):
    await service.delete_catalog(catalog_id)
    return ResponseSchema[None](data=None, message="Training catalog item deleted")


# ── Enrollment listing for a catalog item ──────────────────────


@router.get(
    "/{catalog_id}/enrollments",
    response_model=ResponseSchema[PaginatedResponse[EnrollmentOut]],
)
async def list_catalog_enrollments(
    catalog_id: UUID,
    params: Params = Depends(),
    service: TrainingCatalogManagementService = Depends(get_service),
):
    result = await service.list_catalog_enrollments(catalog_id, params)
    return ResponseSchema(data=result, message="Enrollments retrieved")


# ── Verification endpoints ───────────────────────────────────


@router.get(
    "/verifications",
    response_model=ResponseSchema[PaginatedResponse[EnrollmentOut]],
)
async def list_verifications(
    params: Params = Depends(),
    status: str | None = Query(None),
    search: str | None = Query(None),
    service: TrainingCatalogManagementService = Depends(get_service),
):
    result = await service.list_pending_verifications(
        params=params, status_filter=status, search=search
    )
    return ResponseSchema(data=result, message="Verifications retrieved")


@router.patch(
    "/verifications/{enrollment_id}",
    response_model=ResponseSchema[EnrollmentOut],
)
async def review_enrollment(
    enrollment_id: UUID,
    payload: EnrollmentReviewRequest,
    claims: Claims = Depends(require_auth()),
    service: TrainingCatalogManagementService = Depends(get_service),
):
    result = await service.review_enrollment(enrollment_id, payload, claims)
    return ResponseSchema(data=result, message="Enrollment reviewed")
