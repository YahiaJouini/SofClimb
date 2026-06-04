from uuid import UUID

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Params
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.training_catalog import (
    CatalogBrowseItem,
    EnrollmentSubmitRequest,
    MyEnrollmentOut,
)
from app.schemas.pagination import PaginatedResponse
from app.schemas.response import ResponseSchema
from app.services.collaborator.training_catalog import (
    CollaboratorTrainingCatalogService,
)

router = APIRouter(tags=["Collaborator Training Catalog"])


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorTrainingCatalogService:
    return CollaboratorTrainingCatalogService(db)


# ── Browse catalog ───────────────────────────────────────────


@router.get("", response_model=ResponseSchema[PaginatedResponse[CatalogBrowseItem]])
async def browse_catalog(
    params: Params = Depends(),
    search: str | None = Query(None),
    category_id: int | None = Query(None),
    skill_id: int | None = Query(None),
    training_type: str | None = Query(None),
    open_now: bool = Query(True),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorTrainingCatalogService = Depends(get_service),
):
    result = await service.browse_catalog(
        params=params,
        user_id=claims.user_id,
        category_id=category_id,
        skill_id=skill_id,
        training_type=training_type,
        search=search,
        exclude_enrolled=open_now,
    )
    return ResponseSchema(data=result, message="Training catalog retrieved")


# ── Enroll ───────────────────────────────────────────────────


@router.post(
    "/{catalog_id}/enroll",
    response_model=ResponseSchema[MyEnrollmentOut],
    status_code=201,
)
async def enroll(
    catalog_id: UUID,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorTrainingCatalogService = Depends(get_service),
):
    result = await service.enroll(claims.user_id, catalog_id)
    return ResponseSchema(data=result, message="Successfully enrolled")


# ── Submit completion ────────────────────────────────────────


@router.patch(
    "/enrollments/{enrollment_id}/submit",
    response_model=ResponseSchema[MyEnrollmentOut],
)
async def submit_completion(
    enrollment_id: UUID,
    payload: EnrollmentSubmitRequest,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorTrainingCatalogService = Depends(get_service),
):
    result = await service.submit_completion(claims.user_id, enrollment_id, payload)
    return ResponseSchema(data=result, message="Completion submitted for verification")


# ── My enrollments ───────────────────────────────────────────


@router.get(
    "/enrollments",
    response_model=ResponseSchema[PaginatedResponse[MyEnrollmentOut]],
)
async def list_my_enrollments(
    params: Params = Depends(),
    status: str | None = Query(None),
    q: str | None = Query(None),
    claims: Claims = Depends(require_auth()),
    service: CollaboratorTrainingCatalogService = Depends(get_service),
):
    result = await service.list_my_enrollments(
        user_id=claims.user_id, params=params, status_filter=status, q=q
    )
    return ResponseSchema(data=result, message="Enrollments retrieved")


# ── Cancel enrollment ────────────────────────────────────────


@router.delete(
    "/enrollments/{enrollment_id}",
    response_model=ResponseSchema[None],
)
async def cancel_enrollment(
    enrollment_id: UUID,
    claims: Claims = Depends(require_auth()),
    service: CollaboratorTrainingCatalogService = Depends(get_service),
):
    await service.cancel_enrollment(claims.user_id, enrollment_id)
    return ResponseSchema[None](data=None, message="Enrollment cancelled")
