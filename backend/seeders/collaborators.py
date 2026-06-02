from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.user import User
from app.database.models.collaborator import Collaborator
from app.database.models.enum import SystemRole, MobilityStatus
from seeders.constants import COLLAB_YAHIA_ID, COLLAB_ANAS_ID


async def seed_active_collaborators(session: AsyncSession, dept_map: dict[str, int], pos_map: dict[str, int]) -> None:
    """Seed active collaborator users with profiles."""

    collaborators = [
        {
            "id": COLLAB_YAHIA_ID,
            "first_name": "Yahia",
            "last_name": "Jouini",
            "email": "jouiniyahya117@gmail.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Junior Software Engineer"],
        },
        {
            "id": COLLAB_ANAS_ID,
            "first_name": "Anas",
            "last_name": "Farrah",
            "email": "anaskamel.farah@gmail.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Junior Software Engineer"],
        },
    ]

    for collab_data in collaborators:
        user = User(
            id=collab_data["id"],
            first_name=collab_data["first_name"],
            last_name=collab_data["last_name"],
            email=collab_data["email"],
            system_role=SystemRole.COLLABORATOR,
            is_onboarded=True,
            department_id=collab_data["department_id"],
            job_position_id=collab_data["job_position_id"],
        )
        session.add(user)

    await session.flush()

    # Create collaborator profiles
    for collab_data in collaborators:
        profile = Collaborator(
            id=collab_data["id"],
            mobility_status=MobilityStatus.OPEN,
            weekly_capacity_hours=40,
        )
        session.add(profile)

    await session.flush()

    print(f"[SEEDER] [5/6] SUCCESS: Created {len(collaborators)} active collaborators.")
