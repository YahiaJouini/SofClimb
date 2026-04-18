from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException

from app.database.models.skill import Skill
from app.database.models.category import Category
from app.database.models.enum import SystemRole
from app.schemas.master_data.skills import (
    SkillCreate,
    SkillUpdate,
)


class SkillManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_skill(
        self, payload: SkillCreate, requester_role: SystemRole
    ) -> Skill:
        target_res = await self.db.execute(
            select(Category).where(Category.slug == payload.category_slug)
        )
        if not target_res.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Category not found")

        skill = Skill(
            name=payload.name,
            category_id=payload.category_slug,
            created_by_role=requester_role,
        )
        self.db.add(skill)
        await self.db.commit()
        await self.db.refresh(skill)
        return skill

    async def update_skill(
        self, skill_slug: str, payload: SkillUpdate, requester_role: SystemRole
    ) -> Skill:
        result = await self.db.execute(select(Skill).where(Skill.slug == skill_slug))
        skill = result.scalar_one_or_none()
        if not skill:
            raise HTTPException(status_code=404, detail="Skill not found")

        # Security Guardrail
        if (
            requester_role == SystemRole.HR
            and skill.created_by_role == SystemRole.ADMIN
        ):
            raise HTTPException(
                status_code=403, detail="HR cannot modify an ADMIN created skill"
            )

        skill.name = payload.name
        await self.db.commit()
        await self.db.refresh(skill)
        return skill

    async def delete_skill(self, skill_slug: str, requester_role: SystemRole) -> None:
        result = await self.db.execute(select(Skill).where(Skill.slug == skill_slug))
        skill = result.scalar_one_or_none()
        if not skill:
            raise HTTPException(status_code=404, detail="Skill not found")

        # Security Guardrail
        if (
            requester_role == SystemRole.HR
            and skill.created_by_role == SystemRole.ADMIN
        ):
            raise HTTPException(
                status_code=403, detail="HR cannot delete an ADMIN created skill"
            )

        await self.db.delete(skill)
        await self.db.commit()
