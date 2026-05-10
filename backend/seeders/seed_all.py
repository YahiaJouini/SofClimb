"""
SOFCLIMB HIGH-FIDELITY SEEDER
═══════════════════════════════
Produces a realistic demo environment with:
  • 6 users (1 Admin, 1 HR, 3 Collaborators, 1 Pending Onboard)
  • 11 skills across 4 categories
  • 3 active projects with mixed role states
  • 2 active assignments (Karim 25h on DataPipe, Youssef 20h on GreenConnect)
  • 2 applications (PENDING + UNDER_REVIEW) with audit trail
  • 2 training catalog entries + 1 enrollment
"""

import asyncio
import os
import sys
from sqlalchemy import text

# ── sys.path setup ──────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from app.database.database import engine, SessionLocal
from seeders.taxonomy import seed_taxonomy
from seeders.users import seed_users
from seeders.profiles import seed_profiles
from seeders.projects import seed_projects
from seeders.trainings import seed_trainings_and_bridge

async def clear_database(session):
    print("Clearing database completely (TRUNCATE CASCADE)...")
    tables = [
        "project_application_history",
        "project_applications",
        "training_enrollments",
        "attachments",
        "work_experiences",
        "educations",
        "certifications",
        "collaborator_skills",
        "contact_information",
        "collaborator_positions",
        "collaborators",
        "hr",
        "project_assignments",
        "project_need_skills",
        "project_roles",
        "projects",
        "training_catalog_skills",
        "training_catalog",
        "trainings",
        "skills",
        "categories",
        "notifications",
        "otps",
        "users",
        "departments",
        "positions"
    ]
    # We use TRUNCATE CASCADE for a definitive wipe
    truncate_query = f"TRUNCATE TABLE {', '.join(tables)} CASCADE;"
    await session.execute(text(truncate_query))
    await session.commit()
    print("Database cleared completely.")

async def seed_all():
    print("═══════════════════════════════════════════")
    print("      SOFCLIMB HIGH-FIDELITY SEEDER")
    print("═══════════════════════════════════════════")

    async with SessionLocal() as session:
        try:
            # 1. Cleanup
            await clear_database(session)

            # 2. Users (Foundation for FKs in skills/projects)
            await seed_users(session)
            await session.commit()

            # 3. Taxonomy
            skill_map = await seed_taxonomy(session)
            await session.commit()

            # 4. Profiles
            await seed_profiles(session, skill_map)
            await session.commit()

            # 5. Projects & Assignments
            k8s_role_id = await seed_projects(session, skill_map)
            await session.commit()

            # 6. Trainings & Bridge (Applications/Enrollments)
            await seed_trainings_and_bridge(session, skill_map, k8s_role_id)
            await session.commit()

            print("\n═══════════════════════════════════════════")
            print("      ALL SEEDERS COMPLETED SUCCESSFULLY")
            print("═══════════════════════════════════════════")
            print()
            print("  Demo Capacity State:")
            print("  ├─ Karim:   25h / 40h (assigned to DataPipe ETL)")
            print("  ├─ Youssef: 20h / 32h (assigned to GreenConnect IoT)")
            print("  ├─ Ines:     0h / 40h (fully available)")
            print("  │")
            print("  Pipeline:")
            print("  ├─ Karim → GreenConnect K8s role:   PENDING")
            print("  └─ Ines  → AIFlow MLOps role:       UNDER_REVIEW")
            print()

        except Exception as e:
            await session.rollback()
            print(f"\nFATAL ERROR DURING SEEDING: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)
        finally:
            await engine.dispose()

if __name__ == "__main__":
    asyncio.run(seed_all())
