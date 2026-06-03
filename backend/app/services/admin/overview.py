"""Admin overview service — aggregation queries for the admin dashboard."""

from __future__ import annotations

from datetime import date, timedelta

from sqlalchemy import case, cast, Date, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.category import Category
from app.database.models.department import Department
from app.database.models.project import Project
from app.database.models.skill import Skill
from app.database.models.user import User
from app.database.models.enum import ProjectStatus, SystemRole
from app.schemas.admin.overview import (
    AdminOverviewSchema,
    DepartmentCountDTO,
    OnboardingStatsDTO,
    RegistrationTrendDTO,
    TaxonomyStatsDTO,
)


class AdminOverviewService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_overview(self) -> AdminOverviewSchema:
        (
            users_by_role,
            users_by_department,
            onboarding,
            recent_registrations,
            taxonomy,
            projects_summary,
        ) = await self._gather_all()

        return AdminOverviewSchema(
            users_by_role=users_by_role,
            users_by_department=users_by_department,
            onboarding=onboarding,
            recent_registrations=recent_registrations,
            taxonomy=taxonomy,
            projects_summary=projects_summary,
        )

    async def _gather_all(
        self,
    ) -> tuple[
        dict[str, int],
        list[DepartmentCountDTO],
        OnboardingStatsDTO,
        list[RegistrationTrendDTO],
        TaxonomyStatsDTO,
        dict[str, int],
    ]:
        users_by_role = await self._users_by_role()
        users_by_department = await self._users_by_department()
        onboarding = await self._onboarding_stats()
        recent_registrations = await self._recent_registrations()
        taxonomy = await self._taxonomy_stats()
        projects_summary = await self._projects_summary()

        return (
            users_by_role,
            users_by_department,
            onboarding,
            recent_registrations,
            taxonomy,
            projects_summary,
        )

    # ── Individual Aggregations ───────────────────────────────────────────

    async def _users_by_role(self) -> dict[str, int]:
        stmt = select(
            User.system_role, func.count(User.id)
        ).group_by(User.system_role)
        result = await self.db.execute(stmt)
        rows = result.all()

        role_counts: dict[str, int] = {role.value: 0 for role in SystemRole}
        for role, count in rows:
            role_counts[role.value] = count
        return role_counts

    async def _users_by_department(self) -> list[DepartmentCountDTO]:
        stmt = (
            select(Department.name, func.count(User.id))
            .join(User, User.department_id == Department.id)
            .group_by(Department.name)
            .order_by(func.count(User.id).desc())
        )
        result = await self.db.execute(stmt)
        return [
            DepartmentCountDTO(department_name=name, count=count)
            for name, count in result.all()
        ]

    async def _onboarding_stats(self) -> OnboardingStatsDTO:
        stmt = select(
            func.count(User.id).label("total"),
            func.count(case((User.is_onboarded.is_(True), 1))).label("onboarded"),
        )
        result = await self.db.execute(stmt)
        row = result.one()
        total: int = row.total or 0
        onboarded: int = row.onboarded or 0
        not_onboarded = total - onboarded
        percentage = (onboarded / total * 100) if total > 0 else 0.0

        return OnboardingStatsDTO(
            total_users=total,
            onboarded=onboarded,
            not_onboarded=not_onboarded,
            percentage=round(percentage, 1),
        )

    async def _recent_registrations(self) -> list[RegistrationTrendDTO]:
        thirty_days_ago = date.today() - timedelta(days=30)
        stmt = (
            select(
                cast(User.created_at, Date).label("reg_date"),
                func.count(User.id).label("reg_count"),
            )
            .where(cast(User.created_at, Date) >= thirty_days_ago)
            .group_by(cast(User.created_at, Date))
            .order_by(cast(User.created_at, Date))
        )
        result = await self.db.execute(stmt)
        counts_by_date = {row.reg_date: row.reg_count for row in result.all()}

        # Fill all 30 days so the chart renders a continuous line
        today = date.today()
        return [
            RegistrationTrendDTO(
                date=thirty_days_ago + timedelta(days=i),
                count=counts_by_date.get(thirty_days_ago + timedelta(days=i), 0),
            )
            for i in range(31)
            if (thirty_days_ago + timedelta(days=i)) <= today
        ]

    async def _taxonomy_stats(self) -> TaxonomyStatsDTO:
        cat_count = await self.db.scalar(select(func.count(Category.id)))
        skill_count = await self.db.scalar(select(func.count(Skill.id)))
        return TaxonomyStatsDTO(
            total_categories=cat_count or 0,
            total_skills=skill_count or 0,
        )

    async def _projects_summary(self) -> dict[str, int]:
        stmt = select(
            Project.status, func.count(Project.id)
        ).group_by(Project.status)
        result = await self.db.execute(stmt)
        rows = result.all()

        summary: dict[str, int] = {status.value: 0 for status in ProjectStatus}
        for status, count in rows:
            summary[status.value] = count
        return summary
