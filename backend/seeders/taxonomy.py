import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.category import Category
from app.database.models.skill import Skill
from app.database.models.enum import SystemRole
from seeders.constants import ADMIN_ID
from datetime import datetime

async def seed_taxonomy(session: AsyncSession) -> dict[str, int]:
    """Seeds categories and skills. Returns a mapping of skill names to their IDs."""
    print("Seeding Taxonomy (Categories & Skills)...")

    # 1. Categories
    categories_data = [
        {"name": "Software Development", "slug": "software-development"},
        {"name": "Data & AI", "slug": "data-ai"},
        {"name": "Cloud & Infrastructure", "slug": "cloud-infrastructure"},
        {"name": "Soft Skills", "slug": "soft-skills"},
    ]

    cat_map = {}
    for cat_info in categories_data:
        cat = Category(name=cat_info["name"], slug=cat_info["slug"])
        session.add(cat)
        await session.flush()
        cat_map[cat_info["name"]] = cat.id

    # Subcategories
    subcategories_data = [
        {"name": "Frontend", "slug": "frontend", "parent_id": cat_map["Software Development"]},
        {"name": "Backend", "slug": "backend", "parent_id": cat_map["Software Development"]},
        {"name": "Machine Learning", "slug": "machine-learning", "parent_id": cat_map["Data & AI"]},
        {"name": "Data Engineering", "slug": "data-engineering", "parent_id": cat_map["Data & AI"]},
        {"name": "DevOps", "slug": "devops", "parent_id": cat_map["Cloud & Infrastructure"]},
    ]

    for subcat_info in subcategories_data:
        subcat = Category(
            name=subcat_info["name"], 
            slug=subcat_info["slug"], 
            parent_id=subcat_info["parent_id"]
        )
        session.add(subcat)
        await session.flush()
        cat_map[subcat_info["name"]] = subcat.id

    # 2. Skills
    skills_data = [
        # Frontend
        {"name": "React", "slug": "react", "category_id": cat_map["Frontend"]},
        {"name": "TypeScript", "slug": "typescript", "category_id": cat_map["Frontend"]},
        # Backend
        {"name": "Node.js", "slug": "node-js", "category_id": cat_map["Backend"]},
        {"name": "PostgreSQL", "slug": "postgresql", "category_id": cat_map["Backend"]},
        {"name": "Python", "slug": "python", "category_id": cat_map["Backend"]},
        # ML
        {"name": "PyTorch", "slug": "pytorch", "category_id": cat_map["Machine Learning"]},
        {"name": "TensorFlow", "slug": "tensorflow", "category_id": cat_map["Machine Learning"]},
        {"name": "Scikit-learn", "slug": "scikit-learn", "category_id": cat_map["Machine Learning"]},
        # DevOps
        {"name": "Docker", "slug": "docker", "category_id": cat_map["DevOps"]},
        {"name": "Kubernetes", "slug": "kubernetes", "category_id": cat_map["DevOps"]},
        {"name": "AWS", "slug": "aws", "category_id": cat_map["DevOps"]},
    ]

    skill_id_map = {}
    for skill_info in skills_data:
        skill = Skill(
            name=skill_info["name"],
            slug=skill_info["slug"],
            category_id=skill_info["category_id"],
            created_by_id=ADMIN_ID,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        session.add(skill)
        await session.flush()
        skill_id_map[skill_info["name"]] = skill.id

    print(f"Successfully seeded {len(cat_map)} categories and {len(skill_id_map)} skills.")
    return skill_id_map
