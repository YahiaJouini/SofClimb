from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.schemas.auth import Claims
from app.schemas.collaborator.capacity import CapacityDashboardOut
from app.schemas.response import ResponseSchema
from app.services.collaborator.capacity import CollaboratorCapacityService

router = APIRouter(tags=["Collaborator Capacity"])


async def get_capacity_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorCapacityService:
    return CollaboratorCapacityService(db)


@router.get(
    "/dashboard",
    response_model=ResponseSchema[CapacityDashboardOut],
)
async def get_capacity_dashboard(
    claims: Claims = Depends(require_auth()),
    service: CollaboratorCapacityService = Depends(get_capacity_service),
):
    dashboard = await service.get_dashboard(claims=claims)
    return ResponseSchema(data=dashboard, message="Capacity dashboard retrieved")
