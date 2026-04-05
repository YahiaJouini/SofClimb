from uuid import UUID

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.core.exceptions import (
    CollaboratorNotFoundException,
    SkillNotFoundException,
    SkillAlreadyAssignedException,
)
from app.database.models.collaborator import Collaborator, CollaboratorSkill
from app.database.models.skill import Skill
from app.schemas.skill import UserSkillOut


class CollaboratorSkillsService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def _get_collaborator(self, user_id: UUID) -> Collaborator:
        result = await self.db.execute(
            select(Collaborator).where(Collaborator.user_id == user_id)
        )
        collaborator = result.scalar_one_or_none()

        if not collaborator:
            raise CollaboratorNotFoundException()

        return collaborator

    async def _build_skill_out(self, cs: CollaboratorSkill) -> UserSkillOut:
        skill = await self.db.execute(
            select(Skill).options(joinedload(Skill.category)).where(Skill.id == cs.skill_id)
        )
        skill = skill.scalar_one()

        return UserSkillOut(
            skill_id=skill.id,
            skill_name=skill.name,
            category=skill.category.name,
            proficiency_level=cs.proficiency_level,
        )

    async def get_skills(self, user_id: UUID) -> list[UserSkillOut]:
        collaborator = await self._get_collaborator(user_id)

        result = await self.db.execute(
            select(CollaboratorSkill).where(
                CollaboratorSkill.collaborator_id == collaborator.id
            )
        )
        collaborator_skills = result.scalars().all()

        return [await self._build_skill_out(cs) for cs in collaborator_skills]

    async def add_skills(self, user_id: UUID, skill_ids: list[int]) -> list[UserSkillOut]:
        collaborator = await self._get_collaborator(user_id)

        # Validate all skill_ids exist in master list
        result = await self.db.execute(
            select(Skill).where(Skill.id.in_(skill_ids))
        )
        found_skills = result.scalars().all()
        found_ids = {s.id for s in found_skills}

        missing = set(skill_ids) - found_ids
        if missing:
            raise SkillNotFoundException(
                detail=f"Skills not found: {', '.join(str(i) for i in missing)}"
            )

        # Check for already assigned skills
        result = await self.db.execute(
            select(CollaboratorSkill).where(
                CollaboratorSkill.collaborator_id == collaborator.id,
                CollaboratorSkill.skill_id.in_(skill_ids),
            )
        )
        existing = {cs.skill_id for cs in result.scalars().all()}

        duplicates = set(skill_ids) & existing
        if duplicates:
            raise SkillAlreadyAssignedException(
                detail=f"Skills already assigned: {', '.join(str(i) for i in duplicates)}"
            )

        # Add new skills with default proficiency
        new_entries = [
            CollaboratorSkill(
                collaborator_id=collaborator.id,
                skill_id=sid,
                proficiency_level=1,
            )
            for sid in skill_ids
        ]
        self.db.add_all(new_entries)
        await self.db.commit()

        return await self.get_skills(user_id)

    async def update_proficiency(
        self, user_id: UUID, skill_id: int, proficiency_level: int
    ) -> UserSkillOut:
        collaborator = await self._get_collaborator(user_id)

        result = await self.db.execute(
            select(CollaboratorSkill).where(
                CollaboratorSkill.collaborator_id == collaborator.id,
                CollaboratorSkill.skill_id == skill_id,
            )
        )
        cs = result.scalar_one_or_none()

        if not cs:
            raise SkillNotFoundException(detail="Skill not assigned to your profile")

        cs.proficiency_level = proficiency_level
        await self.db.commit()
        await self.db.refresh(cs)

        return await self._build_skill_out(cs)

    async def remove_skills(self, user_id: UUID, skill_ids: list[int]) -> None:
        collaborator = await self._get_collaborator(user_id)

        result = await self.db.execute(
            delete(CollaboratorSkill).where(
                CollaboratorSkill.collaborator_id == collaborator.id,
                CollaboratorSkill.skill_id.in_(skill_ids),
            )
        )

        if result.rowcount == 0:
            raise SkillNotFoundException(detail="None of the specified skills were found on your profile")

        await self.db.commit()
