import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database.models.profile import Profile
from app.database.models.skill import EmployeeSkill, Skill
from app.schemas.skills import EmployeeSkillCreate


class SkillService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_all_master_skills(self) -> list[Skill]:
        result = await self.db.execute(select(Skill).order_by(Skill.name.asc()))
        return list(result.scalars().all())

    async def _get_profile_by_user_id(self, user_id: uuid.UUID) -> Profile | None:
        result = await self.db.execute(
            select(Profile).where(Profile.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def get_user_skills(self, user_id: uuid.UUID) -> list[EmployeeSkill] | None:
        profile = await self._get_profile_by_user_id(user_id)
        if profile is None:
            return None

        result = await self.db.execute(
            select(EmployeeSkill)
            .options(selectinload(EmployeeSkill.skill))
            .where(EmployeeSkill.profile_id == profile.id)
        )
        return list(result.scalars().all())

    async def add_user_skill(
        self, user_id: uuid.UUID, payload: EmployeeSkillCreate
    ) -> EmployeeSkill | None:
        profile = await self._get_profile_by_user_id(user_id)
        if profile is None:
            return None

        skill_exists = await self.db.execute(
            select(Skill).where(Skill.id == payload.skill_id)
        )
        if skill_exists.scalar_one_or_none() is None:
            return None

        existing = await self.db.execute(
            select(EmployeeSkill).where(
                EmployeeSkill.profile_id == profile.id,
                EmployeeSkill.skill_id == payload.skill_id,
            )
        )
        if existing.scalar_one_or_none() is not None:
            raise ValueError("Skill already assigned to user")

        employee_skill = EmployeeSkill(
            profile_id=profile.id,
            skill_id=payload.skill_id,
            proficiency_level=payload.proficiency_level,
        )
        self.db.add(employee_skill)
        await self.db.commit()

        created = await self.db.execute(
            select(EmployeeSkill)
            .options(selectinload(EmployeeSkill.skill))
            .where(
                EmployeeSkill.profile_id == profile.id,
                EmployeeSkill.skill_id == payload.skill_id,
            )
        )
        return created.scalar_one_or_none()

    async def update_proficiency(
        self, user_id: uuid.UUID, skill_id: int, proficiency_level: int
    ) -> EmployeeSkill | None:
        profile = await self._get_profile_by_user_id(user_id)
        if profile is None:
            return None

        result = await self.db.execute(
            select(EmployeeSkill)
            .options(selectinload(EmployeeSkill.skill))
            .where(
                EmployeeSkill.profile_id == profile.id,
                EmployeeSkill.skill_id == skill_id,
            )
        )
        employee_skill = result.scalar_one_or_none()
        if employee_skill is None:
            return None

        employee_skill.proficiency_level = proficiency_level
        await self.db.commit()
        await self.db.refresh(employee_skill)
        return employee_skill

    async def delete_user_skill(self, user_id: uuid.UUID, skill_id: int) -> bool | None:
        profile = await self._get_profile_by_user_id(user_id)
        if profile is None:
            return None

        result = await self.db.execute(
            select(EmployeeSkill).where(
                EmployeeSkill.profile_id == profile.id,
                EmployeeSkill.skill_id == skill_id,
            )
        )
        employee_skill = result.scalar_one_or_none()
        if employee_skill is None:
            return False

        await self.db.delete(employee_skill)
        await self.db.commit()
        return True
