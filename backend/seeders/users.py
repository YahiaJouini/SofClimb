from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.user import User
from app.database.models.department import Department
from app.database.models.position import Position
from app.database.models.hr import HR
from app.database.models.collaborator import Collaborator
from app.database.models.contact_info import ContactInformation
from app.database.models.enum import SystemRole, MobilityStatus
from seeders.constants import (
    ADMIN_ID,
    HR_ID,
    COLLAB_KARIM_ID,
    COLLAB_INES_ID,
    COLLAB_YOUSSEF_ID,
    AVATAR_KARIM,
    AVATAR_INES,
    AVATAR_YOUSSEF,
    AVATAR_HR,
    AVATAR_ADMIN,
    COLLAB_ONBOARD,
)


async def seed_users(session: AsyncSession):
    print("Seeding Departments, Positions, and Users...")

    # ── 1. Departments ───────────────────────────────────────────────────
    departments_data = [
        "Talent Mobility & Career Development",
        "Software Engineering",
        "Data & AI",
        "Infrastructure & Cloud",
        "Product Management",
    ]
    dept_map: dict[str, int] = {}
    for name in departments_data:
        dept = Department(name=name)
        session.add(dept)
        await session.flush()
        dept_map[name] = dept.id

    # ── 2. Positions ─────────────────────────────────────────────────────
    positions_data = [
        {"title": "System Administrator", "description": "Manages platform infrastructure and user provisioning."},
        {"title": "HR Business Partner", "description": "Drives talent strategy, workforce planning, and internal mobility."},
        {"title": "Senior Fullstack Developer", "description": "Designs and implements scalable web applications across the stack."},
        {"title": "Machine Learning Engineer", "description": "Develops and deploys ML models for production workloads."},
        {"title": "Cloud Infrastructure Architect", "description": "Designs and operates cloud-native infrastructure and CI/CD pipelines."},
        {"title": "Junior Software Developer", "description": "Entry-level development role with mentorship track."},
        {"title": "Data Engineer", "description": "Designs and maintains data pipelines and warehousing infrastructure."},
    ]
    pos_map: dict[str, int] = {}
    for pos_info in positions_data:
        pos = Position(title=pos_info["title"], description=pos_info["description"])
        session.add(pos)
        await session.flush()
        pos_map[pos_info["title"]] = pos.id

    # ── 3. Users ─────────────────────────────────────────────────────────
    users_to_create = [
        {
            "id": ADMIN_ID,
            "first_name": "Sofclimb",
            "last_name": "Admin",
            "email": "admin@sofrecom.com",
            "system_role": SystemRole.ADMIN,
            "image_url": AVATAR_ADMIN,
            "is_onboarded": True,
            "is_public": False,
            "department_id": dept_map["Infrastructure & Cloud"],
            "job_position_id": pos_map["System Administrator"],
        },
        {
            "id": HR_ID,
            "first_name": "Myriam",
            "last_name": "Kallel",
            "email": "hr@sofrecom.com",
            "system_role": SystemRole.HR,
            "image_url": AVATAR_HR,
            "is_onboarded": True,
            "is_public": True,
            "department_id": dept_map["Talent Mobility & Career Development"],
            "job_position_id": pos_map["HR Business Partner"],
        },
        {
            "id": COLLAB_KARIM_ID,
            "first_name": "Karim",
            "last_name": "Ben Salem",
            "email": "collaborator1@sofrecom.com",
            "system_role": SystemRole.COLLABORATOR,
            "image_url": AVATAR_KARIM,
            "is_onboarded": True,
            "is_public": True,
            "department_id": dept_map["Software Engineering"],
            "job_position_id": pos_map["Senior Fullstack Developer"],
        },
        {
            "id": COLLAB_INES_ID,
            "first_name": "Ines",
            "last_name": "Trabelsi",
            "email": "collaborator2@sofrecom.com",
            "system_role": SystemRole.COLLABORATOR,
            "image_url": AVATAR_INES,
            "is_onboarded": True,
            "is_public": True,
            "department_id": dept_map["Data & AI"],
            "job_position_id": pos_map["Machine Learning Engineer"],
        },
        {
            "id": COLLAB_YOUSSEF_ID,
            "first_name": "Youssef",
            "last_name": "Chahed",
            "email": "collaborator3@sofrecom.com",
            "system_role": SystemRole.COLLABORATOR,
            "image_url": AVATAR_YOUSSEF,
            "is_onboarded": True,
            "is_public": True,
            "department_id": dept_map["Infrastructure & Cloud"],
            "job_position_id": pos_map["Cloud Infrastructure Architect"],
        },
        {
            "id": COLLAB_ONBOARD,
            "first_name": "Pending",
            "last_name": "Collaborator",
            "email": "collaborator0@sofrecom.com",
            "system_role": SystemRole.COLLABORATOR,
            "image_url": None,
            "is_onboarded": False,
            "is_public": False,
            # No department/position yet — pending onboarding
        },
    ]

    for user_data in users_to_create:
        user = User(**user_data)
        session.add(user)

    await session.flush()

    # ── 4. Role-specific records ─────────────────────────────────────────

    # HR Profile (no more department column — it lives on users now)
    hr_profile = HR(id=HR_ID)
    session.add(hr_profile)

    # Collaborator Profiles
    # Karim: full-time 40h, Ines: full-time 40h, Youssef: part-time 32h
    karim_profile = Collaborator(
        id=COLLAB_KARIM_ID,
        bio="Senior Fullstack Developer with 8 years of experience in building scalable web applications. Passionate about React, TypeScript, and cloud architecture.",
        years_of_experience=8,
        is_cv_public=True,
        mobility_status=MobilityStatus.OPEN,
        weekly_capacity_hours=40,
        manager_id=HR_ID,
    )
    session.add(karim_profile)

    ines_profile = Collaborator(
        id=COLLAB_INES_ID,
        bio="Machine Learning Engineer focused on Computer Vision and MLOps. Experienced in deploying models to production using MLflow and Kubernetes.",
        years_of_experience=5,
        is_cv_public=True,
        mobility_status=MobilityStatus.OPEN,
        weekly_capacity_hours=40,
        manager_id=HR_ID,
    )
    session.add(ines_profile)

    youssef_profile = Collaborator(
        id=COLLAB_YOUSSEF_ID,
        bio="Cloud Infrastructure Architect specialized in Kubernetes, Terraform, and AWS. Building resilient systems at scale.",
        years_of_experience=6,
        is_cv_public=True,
        mobility_status=MobilityStatus.OPEN,
        weekly_capacity_hours=32,  # Part-time
        manager_id=HR_ID,
    )
    session.add(youssef_profile)

    onboard_profile = Collaborator(id=COLLAB_ONBOARD)
    session.add(onboard_profile)

    await session.flush()

    # ── 5. Contact Information ───────────────────────────────────────────
    contacts = [
        ContactInformation(
            collaborator_id=COLLAB_KARIM_ID,
            phone_number="+216 22 123 456",
            linkedin_url="https://linkedin.com/in/karimbensalem",
            github_url="https://github.com/kbensalem",
            city="Tunis",
            country="Tunisia",
        ),
        ContactInformation(
            collaborator_id=COLLAB_INES_ID,
            phone_number="+216 55 987 654",
            linkedin_url="https://linkedin.com/in/itrabelsi",
            github_url="https://github.com/ines-trabelsi",
            city="Ariana",
            country="Tunisia",
        ),
        ContactInformation(
            collaborator_id=COLLAB_YOUSSEF_ID,
            phone_number="+216 98 456 789",
            linkedin_url="https://linkedin.com/in/ychahed",
            github_url="https://github.com/youssef-chahed",
            city="Sousse",
            country="Tunisia",
        ),
    ]
    for contact in contacts:
        session.add(contact)

    print(
        f"  Seeded {len(dept_map)} departments, {len(pos_map)} positions, "
        f"{len(users_to_create)} users."
    )
