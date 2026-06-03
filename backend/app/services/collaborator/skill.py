from __future__ import annotations

from uuid import UUID

from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from app.core.exceptions import (
    SkillAlreadyAssignedException,
    SkillNotFoundException,
)
from app.database.models.category import Category
from app.database.models.collaborator import CollaboratorSkill
from app.database.models.enum import NotificationType
from app.database.models.skill import Skill
from app.schemas.collaborator.skill import (
    AddSkillsRequest,
    CategoryOut,
    CollaboratorSkillOut,
    RemoveSkillsRequest,
    UpdateProficiencyRequest,
)
from app.schemas.pagination import PaginatedResponse
from app.services.notification import NotificationPaths, NotificationService


class CollaboratorSkillsService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_skills(
        self,
        user_id: UUID,
        params: Params,
        category_id: int | None = None,
        search: str | None = None,
    ) -> PaginatedResponse[CollaboratorSkillOut]:
        stmt = (
            select(CollaboratorSkill)
            .options(joinedload(CollaboratorSkill.skill).joinedload(Skill.category))
            .join(CollaboratorSkill.skill)
            .where(CollaboratorSkill.collaborator_id == user_id)
        )

        # Cascading category logic
        if category_id is not None:
            category_tree_cte = (
                select(Category.id)
                .where(Category.id == category_id)
                .cte(name="category_tree", recursive=True)
            )
            category_tree_cte = category_tree_cte.union_all(
                select(Category.id).where(Category.parent_id == category_tree_cte.c.id)
            )
            stmt = stmt.where(Skill.category_id.in_(select(category_tree_cte.c.id)))

        if search:
            stmt = stmt.where(Skill.name.ilike(f"%{search}%"))

        stmt = stmt.order_by(Skill.name.asc())

        paginated = await paginate(self.db, stmt, params=params)

        items: list[CollaboratorSkillOut] = []
        for cs in paginated.items:
            items.append(
                CollaboratorSkillOut(
                    id=cs.skill.id,
                    slug=cs.skill.slug,
                    name=cs.skill.name,
                    category=CategoryOut(
                        id=cs.skill.category.id,
                        name=cs.skill.category.name,
                        slug=cs.skill.category.slug,
                    ),
                    proficiency_level=cs.proficiency_level,
                    origin=cs.origin,
                    is_verified=cs.is_verified,
                )
            )

        return PaginatedResponse[CollaboratorSkillOut](
            items=items,
            total=paginated.total,
            page=paginated.page,
            size=paginated.size,
            pages=paginated.pages,
        )

    async def add_skills(
        self, user_id: UUID, payload: AddSkillsRequest
    ) -> list[CollaboratorSkillOut]:
        skills_payload = payload.skills
        skill_ids = [s.skill_id for s in skills_payload]

        result = await self.db.execute(select(Skill).where(Skill.id.in_(skill_ids)))
        found_skills = result.scalars().all()
        found_ids = {s.id for s in found_skills}

        missing = set(skill_ids) - found_ids
        if missing:
            raise SkillNotFoundException(
                detail=f"Skills not found: {', '.join(str(i) for i in missing)}"
            )

        result = await self.db.execute(
            select(CollaboratorSkill).where(
                CollaboratorSkill.collaborator_id == user_id,
                CollaboratorSkill.skill_id.in_(skill_ids),
            )
        )
        existing = {cs.skill_id for cs in result.scalars().all()}

        # Filter out already-assigned skills instead of raising an error
        # (handles race conditions from stale recommendation caches gracefully)
        skills_payload = [s for s in skills_payload if s.skill_id not in existing]

        if not skills_payload:
            raise SkillAlreadyAssignedException(
                detail=f"Skills already assigned: {', '.join(str(i) for i in existing & set(skill_ids))}"
            )

        new_entries = [
            CollaboratorSkill(
                collaborator_id=user_id,
                skill_id=s.skill_id,
                proficiency_level=s.proficiency_level
                if s.proficiency_level is not None
                else 1,
                origin=s.origin,
            )
            for s in skills_payload
        ]
        self.db.add_all(new_entries)
        n = len(new_entries)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Skills added to your profile",
            message=f"You added {n} skill(s) to your profile.",
            notif_type=NotificationType.SUCCESS,
            reference_url=NotificationPaths.SKILLS,
        )
        await self.db.commit()

        added_skill_ids = [s.skill_id for s in skills_payload]
        stmt = (
            select(CollaboratorSkill)
            .options(joinedload(CollaboratorSkill.skill).joinedload(Skill.category))
            .where(
                CollaboratorSkill.collaborator_id == user_id,
                CollaboratorSkill.skill_id.in_(added_skill_ids),
            )
        )
        result = await self.db.execute(stmt)
        added_cs = result.scalars().all()

        out = []
        for cs in added_cs:
            out.append(
                CollaboratorSkillOut(
                    id=cs.skill.id,
                    slug=cs.skill.slug,
                    name=cs.skill.name,
                    category=CategoryOut(
                        id=cs.skill.category.id,
                        name=cs.skill.category.name,
                        slug=cs.skill.category.slug,
                    ),
                    proficiency_level=cs.proficiency_level,
                    origin=cs.origin,
                    is_verified=cs.is_verified,
                )
            )
        return out

    async def update_proficiency(
        self, user_id: UUID, skill_id: int, payload: UpdateProficiencyRequest
    ) -> CollaboratorSkillOut:
        stmt = (
            select(CollaboratorSkill)
            .options(selectinload(CollaboratorSkill.skill).selectinload(Skill.category))
            .where(
                CollaboratorSkill.collaborator_id == user_id,
                CollaboratorSkill.skill_id == skill_id,
            )
        )

        result = await self.db.execute(stmt)
        cs = result.scalar_one_or_none()

        if not cs:
            raise SkillNotFoundException(detail="Skill not assigned to your profile")

        cs.proficiency_level = payload.proficiency_level
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Proficiency updated",
            message=f"You updated proficiency for “{cs.skill.name}”.",
            notif_type=NotificationType.INFO,
            reference_url=NotificationPaths.SKILLS,
        )
        await self.db.commit()

        return CollaboratorSkillOut(
            id=cs.skill.id,
            slug=cs.skill.slug,
            name=cs.skill.name,
            category=CategoryOut(
                id=cs.skill.category.id,
                name=cs.skill.category.name,
                slug=cs.skill.category.slug,
            ),
            proficiency_level=cs.proficiency_level,
            origin=cs.origin,
            is_verified=cs.is_verified,
        )

    async def remove_skills(self, user_id: UUID, payload: RemoveSkillsRequest) -> None:
        skill_ids = payload.skill_ids
        result = await self.db.execute(
            delete(CollaboratorSkill)
            .where(
                CollaboratorSkill.collaborator_id == user_id,
                CollaboratorSkill.skill_id.in_(skill_ids),
            )
            .returning(CollaboratorSkill.id)
        )

        rows = result.fetchall()
        if not rows:
            raise SkillNotFoundException(
                detail="None of the specified skills were found on your profile"
            )

        removed = len(rows)
        await NotificationService.notify(
            self.db,
            user_id=user_id,
            title="Skills removed",
            message=f"You removed {removed} skill(s) from your profile.",
            notif_type=NotificationType.WARNING,
            reference_url=NotificationPaths.SKILLS,
        )
        await self.db.commit()
