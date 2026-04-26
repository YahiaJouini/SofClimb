import asyncio
import os
import sys
import uuid
import random
from datetime import date

# ── sys.path setup MUST be before any app.* imports ──────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))  # Gets /backend/seeders
project_root = os.path.dirname(current_dir)  # Gets /backend

if project_root not in sys.path:
    sys.path.insert(0, project_root)

from sqlalchemy.future import select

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


async def seed_users() -> None:
    async with SessionLocal() as session:
        try:
            print("--- Starting User Seeding ---")

            # ---------------------------------------------------------
            # 1. Admin User (idempotent)
            # ---------------------------------------------------------
            admin_id = uuid.UUID("11111111-1111-1111-1111-111111111111")
            result = await session.execute(
                select(User).where(User.id == admin_id)
            )
            admin_user = result.scalar_one_or_none()

            if not admin_user:
                print("Creating ADMIN...")
                admin_user = User(
                    id=admin_id,
                    first_name="Super",
                    last_name="Admin",
                    email="admin@sofrecom.com",
                    is_onboarded=True,
                    system_role=SystemRole.ADMIN,
                    is_public=False,
                )
                session.add(admin_user)
                await session.flush()
            else:
                print("ADMIN already exists, skipping.")

            # ---------------------------------------------------------
            # 2. HR User (idempotent)
            # ---------------------------------------------------------
            hr_id = uuid.UUID("22222222-2222-2222-2222-222222222222")
            result = await session.execute(
                select(User).where(User.id == hr_id)
            )
            existing_hr = result.scalar_one_or_none()

            if not existing_hr:
                print("Creating HR...")
                hr_user = User(
                    id=hr_id,
                    first_name="Human",
                    last_name="Resources",
                    email="hr@sofrecom.com",
                    is_onboarded=True,
                    system_role=SystemRole.HR,
                    is_public=False,
                )
                session.add(hr_user)
                await session.flush()

                # HR profile (1:1 with User, shares the same PK)
                hr_profile = HR(id=hr_id, department="Talent Acquisition")
                session.add(hr_profile)
                await session.flush()
            else:
                print("HR already exists, skipping.")

            # ---------------------------------------------------------
            # 3. Collaborator User (idempotent — check by email)
            # ---------------------------------------------------------
            collab_email = "collaborator@sofrecom.com"
            result = await session.execute(
                select(User).where(User.email == collab_email)
            )
            existing_collab = result.scalar_one_or_none()

            if not existing_collab:
                print("Creating COLLABORATOR...")
                collab_id = uuid.uuid4()

                collab_user = User(
                    id=collab_id,
                    first_name="John",
                    last_name="Doe",
                    email=collab_email,
                    is_onboarded=True,
                    system_role=SystemRole.COLLABORATOR,
                    is_public=True,
                )
                session.add(collab_user)
                await session.flush()

                # Collaborator profile
                collab_profile = Collaborator(
                    id=collab_id,
                    bio="Passionate Full Stack Developer with 5 years of experience building scalable web applications. Open to new challenges and continuous learning.",
                    years_of_experience=5,
                    is_cv_public=True,
                    mobility_status=MobilityStatus.OPEN,
                    manager_id=None,
                )
                session.add(collab_profile)
                await session.flush()

                # Contact Info
                contact_info = ContactInformation(
                    collaborator_id=collab_id,
                    phone_number="+33 1 23 45 67 89",
                    linkedin_url="https://linkedin.com/in/johndoe",
                    github_url="https://github.com/johndoe",
                    street="123 Sofrecom Avenue",
                    city="Paris",
                    country="France",
                )
                session.add(contact_info)

                # Education
                education = Education(
                    collaborator_id=collab_id,
                    institution="University of Paris",
                    degree="Master's in Computer Science",
                    start_date=date(2016, 9, 1),
                    end_date=date(2018, 6, 30),
                    is_current=False,
                    description="Focused on Distributed Systems and Artificial Intelligence.",
                )
                session.add(education)

                # Work Experience
                work_exp_1 = WorkExperience(
                    collaborator_id=collab_id,
                    role="Software Engineer",
                    company="Tech Startup XYZ",
                    start_date=date(2018, 9, 1),
                    end_date=date(2021, 5, 31),
                    is_current=False,
                    description="Developed microservices using Python and Docker.",
                    company_address="Lyon",
                    company_website="https://tech-xyz.example.com",
                )
                work_exp_2 = WorkExperience(
                    collaborator_id=collab_id,
                    role="Senior Full Stack Developer",
                    company="Sofrecom",
                    start_date=date(2021, 6, 1),
                    end_date=None,
                    is_current=True,
                    description="Leading the development of enterprise internal tools using React and FastAPI.",
                    company_address="Paris",
                    company_website="https://www.sofrecom.com",
                )
                session.add_all([work_exp_1, work_exp_2])

                # Certification
                cert = Certification(
                    collaborator_id=collab_id,
                    title="AWS Certified Solutions Architect - Associate",
                    issuer="Amazon Web Services",
                    issue_date=date(2023, 5, 15),
                    expiration_date=None,
                    credential_url="https://aws.amazon.com/certification/verify/12345",
                    document_url=None,
                )
                session.add(cert)

                # Training
                training = Training(
                    collaborator_id=collab_id,
                    title="Advanced React Architecture",
                    location="Online",
                    start_date=date(2024, 1, 10),
                    end_date=date(2024, 2, 20),
                    description="Deep dive into React concurrency, server components, and performance optimizations.",
                )
                session.add(training)

                await session.flush()

                # ---------------------------------------------------------
                # Seed Collaborator Skills from Database
                # ---------------------------------------------------------
                print("Fetching up to 20 skills to assign to the collaborator...")
                stmt = select(Skill).limit(20)
                result = await session.execute(stmt)
                skills = result.scalars().all()

                collab_skills = []
                for skill in skills:
                    prof_level = random.randint(1, 5)
                    collab_skills.append(
                        CollaboratorSkill(
                            collaborator_id=collab_id,
                            skill_id=skill.id,
                            proficiency_level=prof_level,
                        )
                    )

                if collab_skills:
                    session.add_all(collab_skills)
                    print(f"Assigned {len(collab_skills)} skills to Collaborator.")
                else:
                    print(
                        "No skills found in database. "
                        "Make sure to run category_skill seeder first!"
                    )
            else:
                print("COLLABORATOR already exists, skipping.")

            # Commit transaction
            await session.commit()
            print("--- User Seeding Complete ---")

        except Exception as e:
            await session.rollback()
            print(f"SEEDER ERROR: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(seed_users())
