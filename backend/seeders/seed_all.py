"""
SOFCLIMB CORE DATABASE SEEDER
═══════════════════════════════
Seeds the development database with:
  • 4 Departments & 12 Positions
  • 20 Nested Technical Categories
  • 1 Admin User
  • 1 Talent Manager User
  • 2 Active Collaborators (Yahia, Anas)
  • 1 Onboarding Collaborator (invited state)

Execution order enforces FK dependency chain.
All tables are truncated before seeding (dev-only, clean state).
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

from app.database.database import engine, SessionLocal  # noqa: E402
from seeders.departments import seed_departments_and_positions  # noqa: E402
from seeders.categories import seed_categories  # noqa: E402
from seeders.admin import seed_admin  # noqa: E402
from seeders.talent_manager import seed_talent_manager  # noqa: E402
from seeders.collaborators import seed_active_collaborators  # noqa: E402
from seeders.onboarding import seed_onboarding_collaborator  # noqa: E402


TABLES_TO_TRUNCATE = [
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
    "project_assignments",
    "collaborators",
    "talent_managers",
    "project_need_skills",
    "project_roles",
    "projects",
    "training_catalog_skills",
    "training_catalog",
    "trainings",
    "skill_requests",
    "skills",
    "categories",
    "notifications",
    "otps",
    "users",
    "departments",
    "positions",
]


async def clear_database(session) -> None:
    """Truncate all tables with CASCADE for a clean dev state."""
    print("[SEEDER] Truncating all tables (CASCADE)...")
    truncate_query = f"TRUNCATE TABLE {', '.join(TABLES_TO_TRUNCATE)} CASCADE;"
    await session.execute(text(truncate_query))
    await session.commit()
    print("[SEEDER] Database cleared.\n")


async def seed_all() -> None:
    print()
    print("═══════════════════════════════════════════")
    print("       SOFCLIMB CORE DATABASE SEEDER")
    print("═══════════════════════════════════════════")
    print()

    async with SessionLocal() as session:
        try:
            # ── 0. Clean State ────────────────────────────────────────────
            await clear_database(session)

            # ── 1. Departments & Positions (Independent) ──────────────────
            print("[SEEDER] [1/6] Starting Departments & Positions seeding...")
            dept_map, pos_map = await seed_departments_and_positions(session)
            await session.commit()

            # ── 2. Categories (Self-referencing tree) ─────────────────────
            print("[SEEDER] [2/6] Starting Categories tree seeding...")
            await seed_categories(session)
            await session.commit()

            # ── 3. Admin User ─────────────────────────────────────────────
            print("[SEEDER] [3/6] Starting Admin user seeding...")
            await seed_admin(session, dept_map, pos_map)
            await session.commit()

            # ── 4. Talent Manager User ────────────────────────────────────
            print("[SEEDER] [4/6] Starting Talent Manager seeding...")
            await seed_talent_manager(session, dept_map, pos_map)
            await session.commit()

            # ── 5. Active Collaborators ───────────────────────────────────
            print("[SEEDER] [5/6] Starting Active Collaborators seeding...")
            await seed_active_collaborators(session, dept_map, pos_map)
            await session.commit()

            # ── 6. Onboarding Collaborator ────────────────────────────────
            print("[SEEDER] [6/6] Starting Onboarding Collaborator seeding...")
            await seed_onboarding_collaborator(session, dept_map, pos_map)
            await session.commit()

            # ── Done ──────────────────────────────────────────────────────
            print()
            print("═══════════════════════════════════════════")
            print("[SEEDER] Database seeding completed successfully.")
            print("═══════════════════════════════════════════")
            print()

        except Exception as e:
            await session.rollback()
            print()
            print("╔══════════════════════════════════════════╗")
            print("║  FATAL ERROR DURING SEEDING             ║")
            print("╚══════════════════════════════════════════╝")
            print(f"  Error: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)
        finally:
            await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed_all())
