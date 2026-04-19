from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import delete, select
from fastapi import HTTPException

from app.database.models.skill import Skill
from app.database.models.category import Category
from app.database.models.enum import SystemRole
from app.schemas.master_data.skills import SkillCreate, SkillUpdate


class SkillManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_skill(
        self, payload: SkillCreate, requester_role: SystemRole
    ) -> Skill:
        target_res = await self.db.execute(
            select(Category.id).where(Category.id == payload.category_id)
        )
        if not target_res.scalar_one_or_none():
            raise HTTPException(status_code=404, detail="Category not found")

        skill = Skill(
            name=payload.name,
            slug=payload.slug,
            category_id=payload.category_id,
            created_by_role=requester_role,
        )

        self.db.add(skill)
        await self.db.commit()
        await self.db.refresh(skill)
        return skill

    async def update_skill(
        self, skill_id: int, payload: SkillUpdate, requester_role: SystemRole
    ) -> Skill:
        result = await self.db.execute(select(Skill).where(Skill.id == skill_id))
        skill = result.scalar_one_or_none()

        if not skill:
            raise HTTPException(status_code=404, detail="Skill not found")

        if (
            requester_role == SystemRole.HR
            and skill.created_by_role == SystemRole.ADMIN
        ):
            raise HTTPException(
                status_code=403, detail="HR cannot modify an ADMIN created skill"
            )

        if payload.name:
            skill.name = payload.name

        if payload.slug:
            skill.slug = payload.slug

        if payload.category_id:
            cat_res = await self.db.execute(
                select(Category.id).where(Category.id == payload.category_id)
            )
            if not cat_res.scalar_one_or_none():
                raise HTTPException(status_code=404, detail="Category not found")
            skill.category_id = payload.category_id

        await self.db.commit()
        await self.db.refresh(skill)
        return skill

    async def delete_skill(self, skill_id: int, requester_role: SystemRole) -> None:
        result = await self.db.execute(select(Skill).where(Skill.id == skill_id))
        skill = result.scalar_one_or_none()

        if not skill:
            raise HTTPException(status_code=404, detail="Skill not found")

        if (
            requester_role == SystemRole.HR
            and skill.created_by_role == SystemRole.ADMIN
        ):
            raise HTTPException(
                status_code=403, detail="HR cannot delete an ADMIN created skill"
            )

        await self.db.delete(skill)
        await self.db.commit()

    async def delete_multiple_skills(
        self, skill_ids: list[int], requester_role: SystemRole
    ) -> None:
        if not skill_ids:
            return

        stmt = select(Skill).where(Skill.id.in_(skill_ids))
        result = await self.db.execute(stmt)
        skills_to_delete = result.scalars().all()

        if not skills_to_delete:
            raise HTTPException(status_code=404, detail="No matching skills found")

        if requester_role == SystemRole.HR:
            admin_created = [
                s.name
                for s in skills_to_delete
                if s.created_by_role == SystemRole.ADMIN
            ]
            if admin_created:
                raise HTTPException(
                    status_code=403,
                    detail=f"HR cannot delete ADMIN-created skills: {', '.join(admin_created)}",
                )

        delete_stmt = delete(Skill).where(Skill.id.in_(skill_ids))
        await self.db.execute(delete_stmt)
        await self.db.commit()
