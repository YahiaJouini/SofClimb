from uuid import UUID

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.core.exceptions import (
    SkillNotFoundException,
    SkillAlreadyAssignedException,
)
from app.database.models.category import Category
from app.database.models.collaborator import CollaboratorSkill
from app.database.models.skill import Skill
from app.schemas.collaborator.skills import (
    AddSkillsRequest,
    CategoryOut,
    RemoveSkillsRequest,
    UpdateProficiencyRequest,
    UserSkillOut,
)


class CollaboratorSkillsService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_skills(self, user_id: UUID) -> list[UserSkillOut]:
        stmt = (
            select(
                Skill.id,
                Skill.slug.label("skill_slug"),
                Skill.name.label("skill_name"),
                Category.id.label("category_id"),
                Category.name.label("category_name"),
                Category.slug.label("category_slug"),
                CollaboratorSkill.proficiency_level,
            )
            .select_from(CollaboratorSkill)
            .join(Skill, CollaboratorSkill.skill_id == Skill.id)
            .join(Category, Skill.category_id == Category.id)
            .where(CollaboratorSkill.collaborator_id == user_id)
        )

        result = await self.db.execute(stmt)
        rows = result.all()

        return [
            UserSkillOut(
                id=row.id,
                slug=row.skill_slug,
                name=row.skill_name,
                category=CategoryOut(
                    id=row.category_id,
                    name=row.category_name,
                    slug=row.category_slug,
                ),
                proficiency_level=row.proficiency_level,
            )
            for row in rows
        ]

    async def add_skills(
        self, user_id: UUID, payload: AddSkillsRequest
    ) -> list[UserSkillOut]:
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

        duplicates = set(skill_ids) & existing
        if duplicates:
            raise SkillAlreadyAssignedException(
                detail=f"Skills already assigned: {', '.join(str(i) for i in duplicates)}"
            )

        new_entries = [
            CollaboratorSkill(
                collaborator_id=user_id,
                skill_id=s.skill_id,
                proficiency_level=s.proficiency_level
                if s.proficiency_level is not None
                else 1,
            )
            for s in skills_payload
        ]
        self.db.add_all(new_entries)
        await self.db.commit()

        return await self.get_skills(user_id)

    async def update_proficiency(
        self, user_id: UUID, skill_id: int, payload: UpdateProficiencyRequest
    ) -> UserSkillOut:
        # 1. Eager load the skill and category so you actually have the data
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
        await self.db.commit()
        return UserSkillOut(
            id=cs.skill.id,
            slug=cs.skill.slug,
            name=cs.skill.name,
            category=CategoryOut(
                id=cs.skill.category.id,
                name=cs.skill.category.name,
                slug=cs.skill.category.slug,
            ),
            proficiency_level=cs.proficiency_level,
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

        if not result.fetchall():
            raise SkillNotFoundException(
                detail="None of the specified skills were found on your profile"
            )

        await self.db.commit()
