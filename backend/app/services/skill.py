from uuid import UUID

from fastapi_pagination import Page, Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from app.database.models.skill import Skill
from app.database.models.user import User
from app.database.models.collaborator import CollaboratorSkill
from app.schemas.collaborator.skills import UserSkillOut
from app.schemas.skill import SkillOut
from app.database.models.enum import SystemRole

class SkillService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_skills(self, params: Params, category_slug: str | None = None) -> Page[SkillOut]:
        query = select(Skill).options(joinedload(Skill.created_by), joinedload(Skill.updated_by))
        if category_slug:
            from app.database.models.category import Category
            query = query.join(Skill.category).where(Category.slug == category_slug)
        return await paginate(self.db, query, params=params)

    async def get_collaborator(self, user_id: UUID) -> dict[str, list[UserSkillOut]]:
        query = (
            select(CollaboratorSkill)
            .options(joinedload(CollaboratorSkill.skill).joinedload(Skill.category))
            .where(CollaboratorSkill.collaborator_id == user_id)
        )
        result = await self.db.execute(query)
        collaborator_skills = result.scalars().all()

        grouped: dict[str, list[UserSkillOut]] = {}
        for cs in collaborator_skills:
            cat_name = cs.skill.category.name
            if cat_name not in grouped:
                grouped[cat_name] = []
            
            grouped[cat_name].append(
                UserSkillOut(
                    id=cs.skill.id,
                    slug=cs.skill.slug,
                    name=cs.skill.name,
                    category=cat_name,
                    proficiency_level=cs.proficiency_level,
                )
            )

        return grouped

    async def get_for_collaborator_browse(
        self, user_id: UUID, params: Params, category_slug: str | None = None
    ) -> Page[SkillOut]:
        query = select(Skill).options(joinedload(Skill.created_by), joinedload(Skill.updated_by)).where(
            ~Skill.collaborators.any(CollaboratorSkill.collaborator_id == user_id)
        )
        if category_slug:
            from app.database.models.category import Category
            query = query.join(Skill.category).where(Category.slug == category_slug)
        
        return await paginate(self.db, query, params=params)

    async def get_hr_skills(self,params:Params) -> Page[SkillOut]:
        query = select(Skill).options(joinedload(Skill.created_by), joinedload(Skill.updated_by)).join(Skill.created_by).where(User.system_role==SystemRole.HR)

        return await paginate(self.db,query,params=params)
