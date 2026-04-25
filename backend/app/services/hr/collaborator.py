from __future__ import annotations

from typing import Any

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.database.models.collaborator import Collaborator
from app.database.models.user import User
from app.schemas.hr.collaborator import CollaboratorTinyOut
from app.schemas.pagination import PaginatedResponse


class CollaboratorService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def search(
        self,
        params: Params,
        query: str | None = None,
    ) -> PaginatedResponse[CollaboratorTinyOut]:
        # Always join User since we need it for ordering and searching
        stmt = (
            select(Collaborator)
            .options(
                joinedload(Collaborator.user),
                joinedload(Collaborator.current_position),
            )
            .join(Collaborator.user)
        )

        if query:
            pattern = f"%{query}%"
            name_filter = or_(
                User.first_name.ilike(pattern),
                User.last_name.ilike(pattern),
                User.email.ilike(pattern),
            )
            stmt = stmt.where(name_filter)

        stmt = stmt.order_by(User.first_name.asc())

        # FIX: explicitly pass query=stmt to prevent Pyright overload issues
        raw_page = await paginate(self.db, query=stmt, params=params)
        return self._map_to_strict_page(raw_page)

    # ------------------------------------------------------------------
    # Private mappers
    # ------------------------------------------------------------------

    def _map_to_strict_page(
        self, raw_page: Any
    ) -> PaginatedResponse[CollaboratorTinyOut]:
        items = []
        for collab in raw_page.items:
            user = collab.user
            position_title = (
                collab.current_position.title if collab.current_position else None
            )
            items.append(
                CollaboratorTinyOut(
                    id=collab.id,
                    first_name=user.first_name,
                    last_name=user.last_name,
                    image_url=user.image_url,
                    email=user.email,
                    current_position_title=position_title,
                )
            )

        return PaginatedResponse[CollaboratorTinyOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
