from datetime import datetime, timedelta, timezone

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

_now = datetime.now(timezone.utc)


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
            "created_at": _now - timedelta(days=5, hours=2),
        },
        {
            "id": COLLAB_ANAS_ID,
            "first_name": "Anas",
            "last_name": "Farrah",
            "email": "anaskamel.farah@gmail.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Junior Software Engineer"],
            "created_at": _now - timedelta(days=3, hours=10),
        },
        {
            "id": COLLAB_SARAH_ID,
            "first_name": "Sarah",
            "last_name": "Ben Amor",
            "email": "sarah.benamor@sofrecom.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Senior Software Engineer"],
            "created_at": _now - timedelta(days=22, hours=14),
        },
        {
            "id": COLLAB_KARIM_ID,
            "first_name": "Karim",
            "last_name": "Trabelsi",
            "email": "karim.trabelsi@sofrecom.com",
            "department_id": dept_map["Cloud & DevOps Architecture (CDA)"],
            "job_position_id": pos_map["DevOps Engineer"],
            "created_at": _now - timedelta(days=19, hours=6),
        },
        {
            "id": COLLAB_NOUR_ID,
            "first_name": "Nour",
            "last_name": "Gharbi",
            "email": "nour.gharbi@sofrecom.com",
            "department_id": dept_map["Data & Artificial Intelligence (DAI)"],
            "job_position_id": pos_map["Data Scientist"],
            "created_at": _now - timedelta(days=15, hours=9),
        },
        {
            "id": COLLAB_OMAR_ID,
            "first_name": "Omar",
            "last_name": "Khemiri",
            "email": "omar.khemiri@sofrecom.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Tech Lead"],
            "created_at": _now - timedelta(days=19, hours=17),
        },
        {
            "id": COLLAB_LINA_ID,
            "first_name": "Lina",
            "last_name": "Mansouri",
            "email": "lina.mansouri@sofrecom.com",
            "department_id": dept_map["Agile Delivery & Management (ADM)"],
            "job_position_id": pos_map["Product Owner"],
            "created_at": _now - timedelta(days=12, hours=4),
        },
        {
            "id": COLLAB_MEHDI_ID,
            "first_name": "Mehdi",
            "last_name": "Bouazizi",
            "email": "mehdi.bouazizi@sofrecom.com",
            "department_id": dept_map["Cloud & DevOps Architecture (CDA)"],
            "job_position_id": pos_map["Cloud Infrastructure Architect"],
            "created_at": _now - timedelta(days=12, hours=11),
        },
        {
            "id": COLLAB_AMIRA_ID,
            "first_name": "Amira",
            "last_name": "Jebali",
            "email": "amira.jebali@sofrecom.com",
            "department_id": dept_map["Data & Artificial Intelligence (DAI)"],
            "job_position_id": pos_map["AI Engineer"],
            "created_at": _now - timedelta(days=8, hours=15),
        },
        {
            "id": COLLAB_YOUSSEF_ID,
            "first_name": "Youssef",
            "last_name": "Hammami",
            "email": "youssef.hammami@sofrecom.com",
            "department_id": dept_map["Digital & Software Engineering (DSE)"],
            "job_position_id": pos_map["Solutions Architect"],
            "created_at": _now - timedelta(days=5, hours=20),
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
            created_at=collab_data["created_at"],
        )
        session.add(user)

    await session.flush()

    # Create collaborator profiles with bio/experience for key users
    _bios: dict[str, tuple[str, int]] = {
        str(COLLAB_YAHIA_ID): (
            "Full-stack software engineer passionate about building scalable web applications. "
            "Experienced in React/TypeScript frontends and Python/FastAPI backends. "
            "Currently focused on cloud-native architectures and DevOps practices at Sofrecom Tunisia.",
            2,
        ),
        str(COLLAB_ANAS_ID): (
            "Software engineer with strong backend focus. Experienced in Python ecosystem and database design. "
            "Contributing to 5G network monitoring solutions at Sofrecom Tunisia.",
            2,
        ),
        str(COLLAB_SARAH_ID): (
            "Senior software engineer specializing in distributed systems and microservices architecture. "
            "8+ years building enterprise-grade platforms for telecom operators.",
            8,
        ),
        str(COLLAB_OMAR_ID): (
            "Tech lead with deep expertise in Java/Python enterprise systems. "
            "Driving architecture decisions for Orange Group's internal platforms.",
            10,
        ),
    }

    for collab_data in collaborators:
        bio_data = _bios.get(str(collab_data["id"]))
        profile = Collaborator(
            id=collab_data["id"],
            bio=bio_data[0] if bio_data else None,
            years_of_experience=bio_data[1] if bio_data else None,
            mobility_status=MobilityStatus.OPEN,
            weekly_capacity_hours=40,
        )
        session.add(profile)

    await session.flush()

    print(f"[SEEDER] [6/8] SUCCESS: Created {len(collaborators)} active collaborators.")
