from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.collaborator.certification import CertificationCreate, CertificationUpdate, CertificationOut
from app.services.collaborator.certification_service import CertificationService

router = APIRouter()

async def get_service(db: AsyncSession = Depends(get_session)) -> CertificationService:
    return CertificationService(db)

@router.get("", response_model=ResponseSchema[list[CertificationOut]])
async def get_all(
    claims: Claims = Depends(require_auth()),
    service: CertificationService = Depends(get_service),
):
    items = await service.get_all(claims.user_id)
    return ResponseSchema(data=[CertificationOut.model_validate(item) for item in items], message="Certifications retrieved")

@router.post("", response_model=ResponseSchema[CertificationOut], status_code=status.HTTP_201_CREATED)
async def add_one(
    payload: CertificationCreate,
    claims: Claims = Depends(require_auth()),
    service: CertificationService = Depends(get_service),
):
    item = await service.add_one(claims.user_id, payload)
    return ResponseSchema(data=CertificationOut.model_validate(item), message="Certification added")

@router.patch("/{cert_id}", response_model=ResponseSchema[CertificationOut])
async def update_one(
    cert_id: UUID,
    payload: CertificationUpdate,
    claims: Claims = Depends(require_auth()),
    service: CertificationService = Depends(get_service),
):
    item = await service.update_one(claims.user_id, cert_id, payload)
    return ResponseSchema(data=CertificationOut.model_validate(item), message="Certification updated")

@router.delete("/{cert_id}", response_model=ResponseSchema)
async def delete_one(
    cert_id: UUID,
    claims: Claims = Depends(require_auth()),
    service: CertificationService = Depends(get_service),
):
    await service.delete_one(claims.user_id, cert_id)
    return ResponseSchema(data=None, message="Certification deleted")
