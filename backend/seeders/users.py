from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.user import User
from app.database.models.hr import HR
from app.database.models.collaborator import Collaborator
from app.database.models.contact_info import ContactInformation
from app.database.models.enum import SystemRole, MobilityStatus
from seeders.constants import (
    ADMIN_ID,
    HR_ID,
    COLLAB_KARIM_ID,
    COLLAB_INES_ID,
    AVATAR_KARIM,
    AVATAR_INES,
    AVATAR_HR,
    AVATAR_ADMIN,
    COLLAB_ONBOARD,
)


async def seed_users(session: AsyncSession):
    print("Seeding Users...")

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
        },
        {
            "id": COLLAB_ONBOARD,
            "first_name": "Pending",  # Placeholder to avoid IntegrityError if DB requires names
            "last_name": "Collaborator",
            "email": "collaborator0@sofrecom.com",
            "system_role": SystemRole.COLLABORATOR,
            "image_url": None,
            "is_onboarded": False,
            "is_public": False,
        },
    ]

    for user_data in users_to_create:
        user = User(**user_data)
        session.add(user)

    await session.flush()

    # HR Profile
    hr_profile = HR(id=HR_ID, department="Talent Mobility & Career Development")
    session.add(hr_profile)

    # Collaborator Profiles
    karim_profile = Collaborator(
        id=COLLAB_KARIM_ID,
        bio="Senior Fullstack Developer with 8 years of experience in building scalable web applications. Passionate about React, TypeScript, and cloud architecture.",
        years_of_experience=8,
        is_cv_public=True,
        mobility_status=MobilityStatus.OPEN,
        manager_id=HR_ID,
    )
    session.add(karim_profile)

    ines_profile = Collaborator(
        id=COLLAB_INES_ID,
        bio="Machine Learning Engineer focused on Computer Vision and MLOps. Experienced in deploying models to production using MLflow and Kubernetes.",
        years_of_experience=5,
        is_cv_public=True,
        mobility_status=MobilityStatus.OPEN,
        manager_id=HR_ID,
    )
    session.add(ines_profile)
    onboard_profile = Collaborator(id=COLLAB_ONBOARD)
    session.add(onboard_profile)

    await session.flush()

    # Contact Information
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
    ]
    for contact in contacts:
        session.add(contact)

    print("Users, HR, and Collaborator profiles seeded.")
