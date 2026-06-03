from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.user import User
from app.database.models.collaborator import Collaborator
from app.database.models.enum import SystemRole, MobilityStatus
from seeders.constants import (
    COLLAB_YAHIA_ID,
    COLLAB_ANAS_ID,
    COLLAB_SARAH_ID,
    COLLAB_KARIM_ID,
    COLLAB_NOUR_ID,
    COLLAB_OMAR_ID,
    COLLAB_LINA_ID,
    COLLAB_MEHDI_ID,
    COLLAB_AMIRA_ID,
    COLLAB_YOUSSEF_ID,
)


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
        {
            "id": COLLAB_SARAH_ID,
            "first_name": "Sarah",
            "last_name": "Ben Amor",
            "email": "sarah.benamor@sofrecom.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Senior Software Engineer"],
        },
        {
            "id": COLLAB_KARIM_ID,
            "first_name": "Karim",
            "last_name": "Trabelsi",
            "email": "karim.trabelsi@sofrecom.com",
            "department_id": dept_map["Cloud & DevOps Architecture (CDA)"],
            "job_position_id": pos_map["DevOps Engineer"],
        },
        {
            "id": COLLAB_NOUR_ID,
            "first_name": "Nour",
            "last_name": "Gharbi",
            "email": "nour.gharbi@sofrecom.com",
            "department_id": dept_map["Data & Artificial Intelligence (DAI)"],
            "job_position_id": pos_map["Data Scientist"],
        },
        {
            "id": COLLAB_OMAR_ID,
            "first_name": "Omar",
            "last_name": "Khemiri",
            "email": "omar.khemiri@sofrecom.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Tech Lead"],
        },
        {
            "id": COLLAB_LINA_ID,
            "first_name": "Lina",
            "last_name": "Mansouri",
            "email": "lina.mansouri@sofrecom.com",
            "department_id": dept_map["Agile Delivery & Management (ADM)"],
            "job_position_id": pos_map["Product Owner"],
        },
        {
            "id": COLLAB_MEHDI_ID,
            "first_name": "Mehdi",
            "last_name": "Bouazizi",
            "email": "mehdi.bouazizi@sofrecom.com",
            "department_id": dept_map["Cloud & DevOps Architecture (CDA)"],
            "job_position_id": pos_map["Cloud Infrastructure Architect"],
        },
        {
            "id": COLLAB_AMIRA_ID,
            "first_name": "Amira",
            "last_name": "Jebali",
            "email": "amira.jebali@sofrecom.com",
            "department_id": dept_map["Data & Artificial Intelligence (DAI)"],
            "job_position_id": pos_map["AI Engineer"],
        },
        {
            "id": COLLAB_YOUSSEF_ID,
            "first_name": "Youssef",
            "last_name": "Hammami",
            "email": "youssef.hammami@sofrecom.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Solutions Architect"],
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

    print(f"[SEEDER] [6/7] SUCCESS: Created {len(collaborators)} active collaborators.")
