from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.database.models.collaborator import Collaborator
from app.database.models.user import User


class CollaboratorDirectoryService:
    """Search the employee directory — all rows in the collaborators table joined with users."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def search(
        self,
        query: str | None = None,
        page: int = 1,
        size: int = 20,
    ) -> tuple[list[Collaborator], int]:
        base = (
            select(Collaborator)
            .options(
                joinedload(Collaborator.user),
                joinedload(Collaborator.current_position),
            )
        )

        count_stmt = select(func.count()).select_from(Collaborator)

        if query:
            pattern = f"%{query}%"
            name_filter = or_(
                User.first_name.ilike(pattern),
                User.last_name.ilike(pattern),
                User.email.ilike(pattern),
            )
            base = base.join(Collaborator.user).where(name_filter)
            count_stmt = count_stmt.join(Collaborator.user).where(name_filter)

        total = (await self.db.execute(count_stmt)).scalar_one()

        offset = (page - 1) * size
        stmt = base.offset(offset).limit(size).order_by(User.first_name)

        # If we haven't already joined user (no query filter), we still need
        # the ordering to work, so join user for the order_by.
        if not query:
            stmt = stmt.join(Collaborator.user)

        result = await self.db.execute(stmt)
        collaborators = result.scalars().unique().all()
        return list(collaborators), total
