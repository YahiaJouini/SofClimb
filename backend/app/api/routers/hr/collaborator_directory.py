from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies.auth import require_auth
from app.database.database import get_session
from app.database.models.enum import SystemRole
from app.schemas.auth import Claims
from app.schemas.hr.collaborator_directory import CollaboratorTinyOut
from app.schemas.response import ResponseSchema
from app.services.hr.collaborator_directory import CollaboratorDirectoryService

router = APIRouter()


async def get_service(
    db: AsyncSession = Depends(get_session),
) -> CollaboratorDirectoryService:
    return CollaboratorDirectoryService(db)


@router.get("", response_model=ResponseSchema[dict])
async def search_collaborators(
    q: str | None = Query(None, description="Search by name or email"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    claims: Claims = Depends(require_auth([SystemRole.HR, SystemRole.ADMIN])),
    service: CollaboratorDirectoryService = Depends(get_service),
):
    collaborators, total = await service.search(query=q, page=page, size=size)

    items = []
    for collab in collaborators:
        user = collab.user
        position_title = None
        if collab.current_position:
            position_title = collab.current_position.title
        items.append(
            CollaboratorTinyOut(
                id=collab.id,
                first_name=user.first_name,
                last_name=user.last_name,
                image_url=user.image_url,
                email=user.email,
                current_position_title=position_title,
            ).model_dump()
        )

    return ResponseSchema(
        data={
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": (total + size - 1) // size if total else 0,
        },
        message="Collaborators retrieved successfully",
    )
