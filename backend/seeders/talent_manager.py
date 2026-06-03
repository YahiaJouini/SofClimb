from datetime import datetime, timedelta, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.user import User
from app.database.models.talent_manager import TalentManager
from app.database.models.enum import SystemRole
from seeders.constants import TALENT_MANAGER_ID


async def seed_talent_manager(session: AsyncSession, dept_map: dict[str, int], pos_map: dict[str, int]) -> None:
    """Seed the Talent Manager user and role-specific record."""

    tm_user = User(
        id=TALENT_MANAGER_ID,
        first_name="Myriam",
        last_name="Kallel",
        email="talent.manager@sofrecom.com",
        system_role=SystemRole.TALENT_MANAGER,
        is_onboarded=True,
        department_id=dept_map["Agile Delivery & Management (ADM)"],
        job_position_id=pos_map["Talent Manager"],
        created_at=datetime.now(timezone.utc) - timedelta(days=25, hours=7),
    )
    session.add(tm_user)
    await session.flush()

    tm_profile = TalentManager(id=TALENT_MANAGER_ID)
    session.add(tm_profile)
    await session.flush()

    print("[SEEDER] [4/7] SUCCESS: Created 1 Talent Manager user.")
