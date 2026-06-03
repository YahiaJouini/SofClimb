from datetime import datetime, timedelta, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.user import User
from app.database.models.enum import SystemRole
from seeders.constants import ADMIN_ID


async def seed_admin(session: AsyncSession, dept_map: dict[str, int], pos_map: dict[str, int]) -> None:
    """Seed the system admin user."""

    admin = User(
        id=ADMIN_ID,
        first_name="Sofclimb",
        last_name="Admin",
        email="admin@sofrecom.com",
        system_role=SystemRole.ADMIN,
        is_onboarded=True,
        department_id=dept_map["Cloud & DevOps Architecture (CDA)"],
        job_position_id=pos_map["Cloud Infrastructure Architect"],
        created_at=datetime.now(timezone.utc) - timedelta(days=28, hours=3),
    )
    session.add(admin)
    await session.flush()

    print("[SEEDER] [3/7] SUCCESS: Created 1 Admin user.")
