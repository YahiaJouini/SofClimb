import asyncio
import os
import sys
import time
import random

current_dir = os.path.dirname(os.path.abspath(__file__))  # Gets /backend/seeders
project_root = os.path.dirname(current_dir)  # Gets /backend

if project_root not in sys.path:
    sys.path.insert(0, project_root)

try:
    # 2. Absolute imports starting from the root 'backend' directory
    from app.database.database import SessionLocal
    from app.database.models.category import Category
    from app.database.models.skill import Skill
    from app.database.models.enum import SystemRole

    # 3. Absolute import for your seeder_data file
    from seeders.seeder_data import (
        generate_slug,
        get_realistic_taxonomy,
        generate_bulk_category_names,
        generate_bulk_skill_names,
        get_random_role,
    )
except ImportError as e:
    print(f"CRITICAL: Import failure.\n{e}")
    sys.exit(1)


async def seed_database() -> None:
    start_time = time.time()
    print("--- Starting Async Database Seeding ---")

    # Instantiate the AsyncSession context manager
    async with SessionLocal() as session:
        print("Injecting realistic taxonomy...")
        tech_tree = get_realistic_taxonomy()

        root_categories: list[Category] = []
        baseline_skills: list[Skill] = []

        # 1. Root Categories
        for parent_name, skills in tech_tree.items():
            cat = Category(name=parent_name, slug=generate_slug(parent_name))
            session.add(cat)
            root_categories.append(cat)

        # Flush to DB to populate Category IDs
        await session.flush()

        # 2. Baseline Skills
        for cat, skills in zip(root_categories, tech_tree.values()):
            for skill_name in skills:
                baseline_skills.append(
                    Skill(
                        name=skill_name,
                        slug=generate_slug(skill_name),
                        category_id=cat.id,
                        created_by_role=SystemRole.ADMIN,  # Cast if needed depending on your Enum config
                    )
                )

        session.add_all(baseline_skills)
        await session.flush()

        print("Generating bulk volume data...")

        # 3. Bulk Categories
        bulk_cat_names = generate_bulk_category_names(50)
        bulk_categories: list[Category] = []

        for name in bulk_cat_names:
            parent = random.choice(root_categories)
            bulk_categories.append(
                Category(name=name, slug=generate_slug(name), parent_id=parent.id)
            )

        session.add_all(bulk_categories)
        await session.flush()

        # 4. Bulk Skills
        all_categories = root_categories + bulk_categories
        bulk_skill_names = generate_bulk_skill_names(1500)
        bulk_skills: list[Skill] = []

        for i, name in enumerate(bulk_skill_names):
            cat = random.choice(all_categories)
            bulk_skills.append(
                Skill(
                    name=name,
                    slug=f"{generate_slug(name)}-{i}",
                    category_id=cat.id,
                    created_by_role=get_random_role(SystemRole),
                )
            )

        chunk_size = 500
        print(f"Inserting {len(bulk_skills)} skills in chunks of {chunk_size}...")

        for i in range(0, len(bulk_skills), chunk_size):
            chunk = bulk_skills[i : i + chunk_size]
            session.add_all(chunk)
            await session.flush()

        # Final commit
        await session.commit()

        duration = time.time() - start_time
        print(f"--- Seeding Complete in {duration:.2f}s ---")
        print(
            f"Inserted: {len(all_categories)} Categories, {len(baseline_skills) + len(bulk_skills)} Skills."
        )


if __name__ == "__main__":
    asyncio.run(seed_database())
