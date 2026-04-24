from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select

from app.database.models.category import Category
from app.database.models.skill import Skill
from app.schemas.category import CategoryTreeOut


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_categories(self, count_skills: bool = False) -> list[CategoryTreeOut]:
        if count_skills:
            stmt = (
                select(Category, func.count(Skill.id).label("total_count"))
                .outerjoin(Skill, Category.id == Skill.category_id)
                .group_by(Category.id)
            )
        else:
            stmt = select(Category)

        result = await self.db.execute(stmt)
        rows = result.all()

        category_map = {}
        roots = []

        for row in rows:
            cat = row[0]
            count = row[1] if count_skills else 0

            cat_out = CategoryTreeOut(
                id=cat.id,
                slug=cat.slug,
                name=cat.name,
                parent_id=cat.parent_id,
                created_at=cat.created_at,
                skill_count=count or 0,
                subcategories=[],
            )
            category_map[cat_out.id] = cat_out

        # Build the Tree structure in memory
        for cat_obj in category_map.values():
            if cat_obj.parent_id is None:
                roots.append(cat_obj)
            else:
                parent = category_map.get(cat_obj.parent_id)
                if parent:
                    parent.subcategories.append(cat_obj)

        return roots
