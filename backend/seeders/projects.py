import asyncio
import os
import sys
import uuid
import random
from datetime import date, timedelta

from sqlalchemy.future import select
from faker import Faker

from app.database.database import SessionLocal
from app.database.models.project import Project, ProjectRole, ProjectNeedSkill
from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ProjectStatus, ProjectNeedStatus, ApplicationStatus
from app.database.models.skill import Skill

from seeders.seeder_data import (
    HR_UUID,
    COLLABORATOR_UUIDS,
    get_project_names,
    get_role_titles,
)

# ── sys.path setup MUST be before any app.* imports ──────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)

if project_root not in sys.path:
    sys.path.insert(0, project_root)


fake = Faker()


async def seed_projects() -> None:
    async with SessionLocal() as session:
        try:
            print("--- Starting Project Seeding ---")

            # 1. Fetch available skills and collaborators
            stmt_skills = select(Skill).limit(100)
            result_skills = await session.execute(stmt_skills)
            available_skills = result_skills.scalars().all()

            if not available_skills:
                print("No skills found. Run category_skill seeder first.")
                return

            stmt_collabs = select(Collaborator).where(
                Collaborator.id.in_(COLLABORATOR_UUIDS)
            )
            result_collabs = await session.execute(stmt_collabs)
            collabs = result_collabs.scalars().all()

            if not collabs:
                print("No collaborators found. Run users seeder first.")
                return

            project_names = get_project_names()
            role_titles = get_role_titles()

            for p_idx, p_name in enumerate(project_names):
                project_id = uuid.uuid4()
                status = random.choice(
                    [
                        ProjectStatus.ACTIVE,
                        ProjectStatus.COMPLETED,
                        ProjectStatus.ARCHIVED,
                    ]
                )
                start_date = date.today() - timedelta(days=random.randint(10, 365))
                end_date = (
                    start_date + timedelta(days=random.randint(30, 365))
                    if status in [ProjectStatus.COMPLETED, ProjectStatus.ARCHIVED]
                    else None
                )

                lead = random.choice(collabs)

                project = Project(
                    id=project_id,
                    name=p_name,
                    description=fake.paragraph(nb_sentences=4),
                    start_date=start_date,
                    end_date=end_date,
                    status=status,
                    lead_id=lead.id,
                    created_by_id=HR_UUID,
                )
                session.add(project)
                await session.flush()

                # Create 2-5 roles per project
                num_roles = random.randint(2, 5)
                for _ in range(num_roles):
                    role = ProjectRole(
                        project_id=project_id,
                        title=random.choice(role_titles),
                        description=fake.paragraph(nb_sentences=2),
                        status=random.choice(list(ProjectNeedStatus)),
                        is_published=random.choice([True, False]),
                        hours_per_week=random.choice([10, 20, 30, 40]),
                        start_date=start_date + timedelta(days=random.randint(1, 15)),
                        end_date=end_date
                        if end_date
                        else start_date + timedelta(days=random.randint(60, 365)),
                    )
                    session.add(role)
                    await session.flush()

                    # Assign 2-4 skills to the role
                    num_skills = random.randint(2, 4)
                    role_skills = random.sample(
                        available_skills, min(num_skills, len(available_skills))
                    )
                    for skill in role_skills:
                        session.add(
                            ProjectNeedSkill(project_role_id=role.id, skill_id=skill.id)
                        )

                    # If published, create applications
                    if role.is_published:
                        num_applicants = random.randint(0, 3)
                        applicants = random.sample(
                            list(collabs), min(num_applicants, len(collabs))
                        )
                        for applicant in applicants:
                            application = ProjectApplication(
                                project_role_id=role.id,
                                collaborator_id=applicant.id,
                                status=random.choice(list(ApplicationStatus)),
                                reviewed_by_id=HR_UUID
                                if random.random() > 0.5
                                else None,
                            )
                            session.add(application)
                            await session.flush()

                            # If accepted, create an assignment
                            if application.status == ApplicationStatus.ACCEPTED:
                                assignment = ProjectAssignment(
                                    collaborator_id=applicant.id,
                                    project_role_id=role.id,
                                    end_date=role.end_date,
                                    assigned_by_id=HR_UUID,
                                )
                                session.add(assignment)

            await session.commit()
            print("--- Project Seeding Complete ---")

        except Exception as e:
            await session.rollback()
            print(f"SEEDER ERROR: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(seed_projects())
