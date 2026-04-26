import asyncio
import os
import sys
import time
import random

# ── sys.path setup MUST be before any app.* imports ──────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))  # Gets /backend/seeders
project_root = os.path.dirname(current_dir)  # Gets /backend

if project_root not in sys.path:
    sys.path.insert(0, project_root)

try:
    import uuid

    from sqlalchemy import delete
    from sqlalchemy.future import select

    from app.database.database import SessionLocal
    from app.database.models.category import Category
    from app.database.models.enum import SystemRole
    from app.database.models.skill import Skill
    from app.database.models.user import User

    # Absolute import for your seeder_data file
    from seeders.seeder_data import (
        generate_bulk_category_names,
        generate_bulk_skill_names,
        generate_slug,
        get_realistic_taxonomy,
    )
except ImportError as e:
    print(f"CRITICAL: Import failure.\n{e}")
    sys.exit(1)

admin_uuid = uuid.UUID("11111111-1111-1111-1111-111111111111")
hr_uuid = uuid.UUID("22222222-2222-2222-2222-222222222222")


async def seed_database() -> None:
    start_time = time.time()
    print("--- Starting Async Database Seeding ---")

    async with SessionLocal() as session:
        try:
            # ──────────────────────────────────────────────────────────
            # 0. Truncate existing data for idempotent re-runs
            #    Order matters: skills → categories (FK dependency)
            # ──────────────────────────────────────────────────────────
            print("Clearing existing skills and categories...")
            await session.execute(delete(Skill))
            await session.execute(delete(Category))
            await session.flush()
            print("Existing data cleared.")

            # ──────────────────────────────────────────────────────────
            # 1. Ensure admin & HR seed users exist
            # ──────────────────────────────────────────────────────────
            print("Ensuring seed users exist...")
            result = await session.execute(select(User).where(User.id == admin_uuid))
            if not result.scalar_one_or_none():
                session.add(
                    User(
                        id=admin_uuid,
                        first_name="Admin",
                        last_name="System",
                        email="admin@sofrecom.com",
                        system_role=SystemRole.ADMIN,
                        is_onboarded=True,
                        is_public=False,
                    )
                )

            result = await session.execute(select(User).where(User.id == hr_uuid))
            if not result.scalar_one_or_none():
                session.add(
                    User(
                        id=hr_uuid,
                        first_name="HR",
                        last_name="Manager",
                        email="hr@sofrecom.com",
                        system_role=SystemRole.HR,
                        is_onboarded=True,
                        is_public=False,
                    )
                )
            await session.flush()

            # ──────────────────────────────────────────────────────────
            # 2. Inject realistic taxonomy (root categories + skills)
            # ──────────────────────────────────────────────────────────
            print("Injecting realistic taxonomy...")
            tech_tree = get_realistic_taxonomy()

            root_categories: list[Category] = []
            baseline_skills: list[Skill] = []

            for parent_name in tech_tree:
                cat = Category(name=parent_name, slug=generate_slug(parent_name))
                session.add(cat)
                root_categories.append(cat)

            # Flush to populate Category IDs
            await session.flush()

            for cat, skills in zip(root_categories, tech_tree.values()):
                for skill_name in skills:
                    baseline_skills.append(
                        Skill(
                            name=skill_name,
                            slug=generate_slug(skill_name),
                            category_id=cat.id,
                            created_by_id=admin_uuid,
                        )
                    )

            session.add_all(baseline_skills)
            await session.flush()

            # ──────────────────────────────────────────────────────────
            # 3. Bulk categories with random deep nesting
            # ──────────────────────────────────────────────────────────
            print("Generating bulk volume data (with random deep nesting)...")

            bulk_cat_names = generate_bulk_category_names(50)
            available_parents = list(root_categories)

            level_chunk_size = 10

            for i in range(0, len(bulk_cat_names), level_chunk_size):
                level_names = bulk_cat_names[i : i + level_chunk_size]
                level_cats = []

                for name in level_names:
                    parent = random.choice(available_parents)
                    level_cats.append(
                        Category(
                            name=name,
                            slug=generate_slug(name),
                            parent_id=parent.id,
                        )
                    )

                session.add_all(level_cats)
                await session.flush()

                available_parents.extend(level_cats)

            # ──────────────────────────────────────────────────────────
            # 4. Bulk skills distributed across the entire tree
            # ──────────────────────────────────────────────────────────
            bulk_skill_names = generate_bulk_skill_names(1500)
            bulk_skills: list[Skill] = []

            for i, name in enumerate(bulk_skill_names):
                cat = random.choice(available_parents)
                bulk_skills.append(
                    Skill(
                        name=name,
                        slug=f"{generate_slug(name)}-{i}",
                        category_id=cat.id,
                        created_by_id=random.choice([admin_uuid, hr_uuid]),
                    )
                )

            chunk_size = 500
            print(f"Inserting {len(bulk_skills)} skills in chunks of {chunk_size}...")

            for i in range(0, len(bulk_skills), chunk_size):
                chunk = bulk_skills[i : i + chunk_size]
                session.add_all(chunk)
                await session.flush()

            # ──────────────────────────────────────────────────────────
            # 5. Commit
            # ──────────────────────────────────────────────────────────
            await session.commit()

            total_cats = len(available_parents)
            total_skills = len(baseline_skills) + len(bulk_skills)
            duration = time.time() - start_time
            print(f"--- Seeding Complete in {duration:.2f}s ---")
            print(f"Inserted: {total_cats} Categories, {total_skills} Skills.")

        except Exception as e:
            await session.rollback()
            print(f"SEEDER ERROR: {e}")
            raise


if __name__ == "__main__":
    asyncio.run(seed_database())
