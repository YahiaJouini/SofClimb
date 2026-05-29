from __future__ import annotations

from collections import defaultdict
from typing import Any
from uuid import UUID

from fastapi import HTTPException, status
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.database.models.category import Category
from app.database.models.collaborator import CollaboratorSkill
from app.database.models.enum import NotificationType, SystemRole
from app.database.models.skill import Skill
from app.schemas.auth import Claims
from app.schemas.category import CategoryTinyOut
from app.schemas.talent_manager.skill import TMSkillOut, SkillCreate, SkillUpdate
from app.schemas.pagination import PaginatedResponse
from app.schemas.user import UserTinyOut
from app.services.notification import NotificationPaths, NotificationService


class SkillManagementService:
    def __init__(self, db: AsyncSession):
        self.db = db

    def _base_query(self):
        return select(Skill).options(
            joinedload(Skill.created_by),
            joinedload(Skill.updated_by),
            joinedload(Skill.category),
        )

    async def list_skills(
        self, params: Params, search: str | None = None, category_id: int | None = None
    ) -> PaginatedResponse[TMSkillOut]:
        query = self._base_query()

        if search:
            query = query.where(Skill.name.ilike(f"%{search}%"))

        if category_id:
            query = query.where(Skill.category_id == category_id)

        query = query.order_by(Skill.name.asc())

        raw_page = await paginate(self.db, query=query, params=params)
        return self._map_to_strict_page(raw_page)

    async def create_skill(self, payload: SkillCreate, requester: Claims) -> TMSkillOut:
        target_res = await self.db.execute(
            select(Category.id).where(Category.id == payload.category_id)
        )
        if not target_res.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
            )

        skill = Skill(
            name=payload.name,
            slug=payload.slug,
            category_id=payload.category_id,
            created_by_id=requester.user_id,
        )

        self.db.add(skill)
        await self.db.commit()

        # Reload with relationships to populate schema
        res = await self.db.execute(self._base_query().where(Skill.id == skill.id))
        loaded_skill = res.scalar_one()
        return self._to_schema(loaded_skill)

    async def update_skill(
        self, skill_id: int, payload: SkillUpdate, requester: Claims
    ) -> TMSkillOut:
        result = await self.db.execute(self._base_query().where(Skill.id == skill_id))
        skill = result.scalar_one_or_none()

        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found"
            )

        if (
            requester.system_role == SystemRole.TALENT_MANAGER
            and skill.created_by
            and skill.created_by.system_role == SystemRole.ADMIN
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="HR cannot modify an ADMIN created skill",
            )

        if payload.name is not None:
            skill.name = payload.name

        if payload.slug is not None:
            skill.slug = payload.slug

        if payload.category_id is not None:
            cat_res = await self.db.execute(
                select(Category.id).where(Category.id == payload.category_id)
            )
            if not cat_res.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
                )
            skill.category_id = payload.category_id

        skill.updated_by_id = requester.user_id

        await self.db.commit()

        # Refresh relationships after commit
        result = await self.db.execute(self._base_query().where(Skill.id == skill_id))
        updated_skill = result.scalar_one()
        return self._to_schema(updated_skill)

    async def delete_skill(self, skill_id: int, requester: Claims) -> None:
        result = await self.db.execute(self._base_query().where(Skill.id == skill_id))
        skill = result.scalar_one_or_none()

        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found"
            )

        if (
            requester.system_role == SystemRole.TALENT_MANAGER
            and skill.created_by
            and skill.created_by.system_role == SystemRole.ADMIN
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="HR cannot delete an ADMIN created skill",
            )

        collab_ids_res = await self.db.execute(
            select(CollaboratorSkill.collaborator_id)
            .where(CollaboratorSkill.skill_id == skill_id)
            .distinct()
        )
        collab_ids = list(collab_ids_res.scalars().all())
        skill_name = skill.name

        await self.db.delete(skill)
        await self.db.commit()

        for uid in collab_ids:
            await NotificationService.notify(
                self.db,
                user_id=uid,
                title="Skill removed from registry",
                message=(
                    f"HR deleted the canonical skill “{skill_name}”. "
                    "It was removed from your profile if you had it."
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.SKILLS,
            )
        if collab_ids:
            await self.db.commit()

    async def delete_multiple_skills(
        self, skill_ids: list[int], requester: Claims
    ) -> None:
        if not skill_ids:
            return

        stmt = self._base_query().where(Skill.id.in_(skill_ids))
        result = await self.db.execute(stmt)
        skills_to_delete = result.scalars().all()

        if not skills_to_delete:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="No matching skills found"
            )

        if requester.system_role == SystemRole.TALENT_MANAGER:
            admin_created = [
                s.name
                for s in skills_to_delete
                if s.created_by and s.created_by.system_role == SystemRole.ADMIN
            ]
            if admin_created:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"HR cannot delete ADMIN-created skills: {', '.join(admin_created)}",
                )

        affected = await self.db.execute(
            select(CollaboratorSkill.collaborator_id, CollaboratorSkill.skill_id).where(
                CollaboratorSkill.skill_id.in_(skill_ids)
            )
        )
        user_skills: defaultdict[UUID, list[int]] = defaultdict(list)
        for collab_id, sid in affected.all():
            user_skills[collab_id].append(sid)
        skill_name_map = {s.id: s.name for s in skills_to_delete}

        delete_stmt = delete(Skill).where(Skill.id.in_(skill_ids))
        await self.db.execute(delete_stmt)
        await self.db.commit()

        for uid, sids in user_skills.items():
            names = ", ".join(skill_name_map[i] for i in sorted(set(sids)))
            await NotificationService.notify(
                self.db,
                user_id=uid,
                title="Skills removed from registry",
                message=(
                    f"HR deleted canonical skills from the registry: {names}. "
                    "They were removed from your profile where applicable."
                ),
                notif_type=NotificationType.WARNING,
                reference_url=NotificationPaths.SKILLS,
            )
        if user_skills:
            await self.db.commit()

    # ------------------------------------------------------------------
    # Private mappers
    # ------------------------------------------------------------------

    def _to_schema(self, skill: Skill) -> TMSkillOut:
        """Maps a single SQLAlchemy ORM model to a Pydantic schema."""
        cat_out = None
        if skill.category:
            cat_out = CategoryTinyOut(
                id=skill.category.id,
                name=skill.category.name,
                slug=skill.category.slug,
            )

        created_by_out = None
        if skill.created_by:
            created_by_out = UserTinyOut(
                id=skill.created_by.id,
                first_name=skill.created_by.first_name,
                last_name=skill.created_by.last_name,
                image_url=skill.created_by.image_url,
                system_role=skill.created_by.system_role,
            )

        updated_by_out = None
        if skill.updated_by:
            updated_by_out = UserTinyOut(
                id=skill.updated_by.id,
                first_name=skill.updated_by.first_name,
                last_name=skill.updated_by.last_name,
                image_url=skill.updated_by.image_url,
                system_role=skill.updated_by.system_role,
            )

        return TMSkillOut(
            id=skill.id,
            name=skill.name,
            slug=skill.slug,
            category=cat_out,
            created_at=skill.created_at,
            updated_at=skill.updated_at,
            created_by=created_by_out,
            updated_by=updated_by_out,
        )

    def _map_to_strict_page(self, raw_page: Any) -> PaginatedResponse[TMSkillOut]:
        """Maps dynamic ORM pagination into a strict Pydantic generic."""
        items = [self._to_schema(skill) for skill in raw_page.items]

        return PaginatedResponse[TMSkillOut](
            items=items,
            total=raw_page.total,
            page=raw_page.page,
            size=raw_page.size,
            pages=raw_page.pages,
        )
