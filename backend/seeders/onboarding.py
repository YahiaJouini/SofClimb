from datetime import datetime, timedelta, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.user import User
from app.database.models.collaborator import Collaborator
from app.database.models.enum import SystemRole
from seeders.constants import COLLAB_ONBOARD_ID


async def seed_onboarding_collaborator(session: AsyncSession, dept_map: dict[str, int], pos_map: dict[str, int]) -> None:
    """Seed an onboarding (admin-invited) collaborator with minimal data."""

    user = User(
        id=COLLAB_ONBOARD_ID,
        email="yahia.jouini.dev@gmail.com",
        system_role=SystemRole.COLLABORATOR,
        is_onboarded=False,
        department_id=dept_map["Digital & Software Engineering (DSE)"],
        job_position_id=pos_map["Junior Software Engineer"],
        created_at=datetime.now(timezone.utc) - timedelta(days=1, hours=5),
    )
    session.add(user)
    await session.flush()

    profile = Collaborator(id=COLLAB_ONBOARD_ID)
    session.add(profile)
    await session.flush()

    print("[SEEDER] [7/7] SUCCESS: Created 1 onboarding collaborator.")
