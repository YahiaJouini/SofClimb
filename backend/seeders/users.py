import asyncio
import os
import sys
import random
from datetime import date, timedelta

from sqlalchemy.future import select
from faker import Faker

from app.database.database import SessionLocal
from app.database.models.user import User
from app.database.models.collaborator import Collaborator
from app.database.models.hr import HR
from app.database.models.contact_info import ContactInformation
from app.database.models.enum import SystemRole, MobilityStatus

from seeders.seeder_data import (
    ADMIN_UUID,
    HR_UUID,
    COLLABORATOR_UUIDS,
    get_random_avatar,
)

# ── sys.path setup MUST be before any app.* imports ──────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))  # Gets /backend/seeders
project_root = os.path.dirname(current_dir)  # Gets /backend

if project_root not in sys.path:
    sys.path.insert(0, project_root)


fake = Faker()


async def seed_users() -> None:
    async with SessionLocal() as session:
        try:
            print("--- Starting User Seeding ---")

            # ---------------------------------------------------------
            # 1. Admin User (idempotent)
            # ---------------------------------------------------------
            result = await session.execute(select(User).where(User.id == ADMIN_UUID))
            admin_user = result.scalar_one_or_none()

            if not admin_user:
                print("Creating ADMIN...")
                admin_user = User(
                    id=ADMIN_UUID,
                    first_name="Super",
                    last_name="Admin",
                    email="admin@sofrecom.com",
                    is_onboarded=True,
                    system_role=SystemRole.ADMIN,
                    is_public=False,
                    image_url=get_random_avatar(is_male=True),
                )
                session.add(admin_user)
                await session.flush()
            else:
                print("ADMIN already exists, skipping.")

            # ---------------------------------------------------------
            # 2. HR User (idempotent)
            # ---------------------------------------------------------
            result = await session.execute(select(User).where(User.id == HR_UUID))
            existing_hr_user = result.scalar_one_or_none()

            if not existing_hr_user:
                print("Creating HR User...")
                hr_user = User(
                    id=HR_UUID,
                    first_name="Human",
                    last_name="Resources",
                    email="hr@sofrecom.com",
                    is_onboarded=True,
                    system_role=SystemRole.HR,
                    is_public=False,
                    image_url=get_random_avatar(is_male=False),
                )
                session.add(hr_user)
                await session.flush()
            else:
                print(
                    "HR User already exists (likely created by category_skill seeder)."
                )

            # Check HR profile
            result_profile = await session.execute(select(HR).where(HR.id == HR_UUID))
            if not result_profile.scalar_one_or_none():
                print("Creating HR Profile...")
                hr_profile = HR(id=HR_UUID, department="Talent Acquisition")
                session.add(hr_profile)
                await session.flush()
            else:
                print("HR Profile already exists, skipping.")

            # 3. Collaborators
            for i, collab_id in enumerate(COLLABORATOR_UUIDS):
                collab_email = f"collaborator{i + 1}@sofrecom.com"
                result = await session.execute(select(User).where(User.id == collab_id))
                existing_collab = result.scalar_one_or_none()

                if not existing_collab:
                    print(f"Creating COLLABORATOR {i + 1}...")
                    is_male = random.choice([True, False])
                    first_name = (fake.first_name_male() if is_male else fake.first_name_female())
                    last_name = fake.last_name()

                    collab_user = User(
                        id=collab_id,
                        first_name=first_name,
                        last_name=last_name,
                        email=collab_email,
                        is_onboarded=True,
                        system_role=SystemRole.COLLABORATOR,
                        is_public=True,
                        image_url=get_random_avatar(is_male=is_male),
                    )
                    session.add(collab_user)
                    await session.flush()

                    # Collaborator profile
                    collab_profile = Collaborator(
                        id=collab_id,
                        bio=fake.paragraph(nb_sentences=3),
                        years_of_experience=random.randint(1, 15),
                        is_cv_public=True,
                        mobility_status=random.choice(list(MobilityStatus)),
                        manager_id=HR_UUID if random.random() > 0.5 else None,
                    )
                    session.add(collab_profile)
                    await session.flush()

                    # Contact Info
                    contact_info = ContactInformation(
                        collaborator_id=collab_id,
                        phone_number=fake.phone_number(),
                        linkedin_url=f"https://linkedin.com/in/{first_name.lower()}{last_name.lower()}",
                        github_url=f"https://github.com/{first_name.lower()}{last_name.lower()}",
                        street=fake.street_address(),
                        city=fake.city(),
                        country=fake.country(),
                    )
                    session.add(contact_info)
                else:
                    print(f"COLLABORATOR {i + 1} already exists, skipping.")

            # Commit transaction
            await session.commit()
            print("--- User Seeding Complete ---")

        except Exception as e:
            await session.rollback()
            print(f"SEEDER ERROR: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(seed_users())
