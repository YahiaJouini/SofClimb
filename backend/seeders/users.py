import asyncio
import os
import sys
import random
from datetime import date, timedelta

from sqlalchemy.future import select
from faker import Faker

from app.database.database import SessionLocal
from app.database.models.user import User
from app.database.models.collaborator import Collaborator, CollaboratorSkill
from app.database.models.hr import HR
from app.database.models.certification import Certification
from app.database.models.training import Training
from app.database.models.contact_info import ContactInformation
from app.database.models.work_experience import WorkExperience
from app.database.models.education import Education
from app.database.models.enum import SystemRole, MobilityStatus
from app.database.models.skill import Skill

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

            # ---------------------------------------------------------
            # 3. Collaborator Users (Iterating over shared UUIDs)
            # ---------------------------------------------------------
            print("Fetching up to 50 skills to assign to collaborators...")
            stmt = select(Skill).limit(50)
            result = await session.execute(stmt)
            available_skills = result.scalars().all()

            for i, collab_id in enumerate(COLLABORATOR_UUIDS):
                collab_email = f"collaborator{i + 1}@sofrecom.com"
                result = await session.execute(select(User).where(User.id == collab_id))
                existing_collab = result.scalar_one_or_none()

                if not existing_collab:
                    print(f"Creating COLLABORATOR {i + 1}...")
                    is_male = random.choice([True, False])
                    first_name = (
                        fake.first_name_male() if is_male else fake.first_name_female()
                    )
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
                    years_exp = random.randint(1, 15)
                    collab_profile = Collaborator(
                        id=collab_id,
                        bio=fake.paragraph(nb_sentences=3),
                        years_of_experience=years_exp,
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

                    # Education
                    education = Education(
                        collaborator_id=collab_id,
                        institution=fake.company() + " University",
                        degree="Master's in "
                        + random.choice(
                            [
                                "Computer Science",
                                "Software Engineering",
                                "Information Technology",
                            ]
                        ),
                        start_date=date(2015, 9, 1),
                        end_date=date(2017, 6, 30),
                        is_current=False,
                        description=fake.sentence(),
                    )
                    session.add(education)

                    # Work Experience
                    work_exp_1 = WorkExperience(
                        collaborator_id=collab_id,
                        role="Software Engineer",
                        company=fake.company(),
                        start_date=date(2018, 9, 1),
                        end_date=date(2021, 5, 31),
                        is_current=False,
                        description=fake.paragraph(nb_sentences=2),
                        company_address=fake.city(),
                        company_website=fake.url(),
                    )
                    work_exp_2 = WorkExperience(
                        collaborator_id=collab_id,
                        role="Senior Full Stack Developer",
                        company="Sofrecom",
                        start_date=date(2021, 6, 1),
                        end_date=None,
                        is_current=True,
                        description="Leading the development of enterprise internal tools.",
                        company_address="Tunis",
                        company_website="https://www.sofrecom.com",
                    )
                    session.add_all([work_exp_1, work_exp_2])

                    # Certification
                    if random.random() > 0.3:
                        cert = Certification(
                            collaborator_id=collab_id,
                            title=random.choice(
                                [
                                    "AWS Certified Solutions Architect",
                                    "GCP Professional Cloud Architect",
                                    "CKA: Certified Kubernetes Administrator",
                                ]
                            ),
                            issuer=random.choice(
                                ["Amazon Web Services", "Google Cloud", "CNCF"]
                            ),
                            issue_date=date(2022, 5, 15),
                            expiration_date=None,
                            credential_url=fake.url(),
                            document_url=None,
                        )
                        session.add(cert)

                    # Training
                    if random.random() > 0.5:
                        training = Training(
                            collaborator_id=collab_id,
                            title=fake.catch_phrase(),
                            location="Online",
                            start_date=date.today() - timedelta(days=60),
                            end_date=date.today() - timedelta(days=30),
                            description=fake.sentence(),
                        )
                        session.add(training)

                    await session.flush()

                    # ---------------------------------------------------------
                    # Seed Collaborator Skills from Database
                    # ---------------------------------------------------------
                    if available_skills:
                        num_skills = random.randint(5, 15)
                        selected_skills = random.sample(
                            available_skills, min(num_skills, len(available_skills))
                        )

                        collab_skills = []
                        for skill in selected_skills:
                            prof_level = random.randint(1, 5)
                            collab_skills.append(
                                CollaboratorSkill(
                                    collaborator_id=collab_id,
                                    skill_id=skill.id,
                                    proficiency_level=prof_level,
                                )
                            )

                        session.add_all(collab_skills)
                        print(
                            f"Assigned {len(collab_skills)} skills to Collaborator {i + 1}."
                        )
                    else:
                        print(
                            "No skills found in database. "
                            "Make sure to run category_skill seeder first!"
                        )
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
