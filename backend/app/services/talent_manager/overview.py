"""HR overview service — aggregation queries for the HR staffing command center."""

from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import Collaborator, CollaboratorSkill, ProjectAssignment
from app.database.models.enum import (
    ApplicationStatus,
    EnrollmentStatus,
    ProjectNeedStatus,
    ProjectStatus,
    SkillRequestStatus,
)
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.database.models.skill_request import SkillRequest
from app.database.models.training_enrollment import TrainingEnrollment
from app.schemas.talent_manager.overview import (
    ApplicationsFunnelDTO,
    CapacityDTO,
    TMOverviewSchema,
    OpenRoleDTO,
    PendingActionsDTO,
    SkillDemandDTO,
    TalentPoolStatsDTO,
)


class TMOverviewService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_overview(self) -> TMOverviewSchema:
        talent_pool = await self._talent_pool()
        capacity = await self._capacity()
        applications_funnel = await self._applications_funnel()
        open_roles = await self._open_roles()
        skill_demand_gap = await self._skill_demand_gap()
        pending_actions = await self._pending_actions()
        projects_by_status = await self._projects_by_status()

        return TMOverviewSchema(
            talent_pool=talent_pool,
            capacity=capacity,
            applications_funnel=applications_funnel,
            open_roles=open_roles,
            skill_demand_gap=skill_demand_gap,
            pending_actions=pending_actions,
            projects_by_status=projects_by_status,
        )

    # ── Individual Aggregations ───────────────────────────────────────────

    async def _talent_pool(self) -> TalentPoolStatsDTO:
        # Subquery: collaborators with an active assignment (no end_date)
        assigned_subq = (
            select(ProjectAssignment.collaborator_id)
            .where(ProjectAssignment.end_date.is_(None))
            .distinct()
            .scalar_subquery()
        )

        stmt = select(
            func.count(Collaborator.id).label("total"),
            func.count(
                func.nullif(Collaborator.id.in_(assigned_subq), False)
            ).label("assigned_raw"),
        )
        result = await self.db.execute(stmt)
        row = result.one()
        total: int = row.total or 0

        # Count assigned separately for clarity
        assigned_stmt = (
            select(func.count(func.distinct(ProjectAssignment.collaborator_id)))
            .where(ProjectAssignment.end_date.is_(None))
        )
        assigned: int = await self.db.scalar(assigned_stmt) or 0
        unassigned = total - assigned

        return TalentPoolStatsDTO(
            total_collaborators=total,
            assigned=assigned,
            unassigned=unassigned,
        )

    async def _capacity(self) -> CapacityDTO:
        # Total available hours from all collaborators
        available_stmt = select(
            func.coalesce(func.sum(Collaborator.weekly_capacity_hours), 0)
        )
        total_available: float = float(await self.db.scalar(available_stmt) or 0)

        # Total assigned hours from active assignments via project_roles.hours_per_week
        assigned_stmt = (
            select(func.coalesce(func.sum(ProjectRole.hours_per_week), 0))
            .join(ProjectAssignment, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(ProjectAssignment.end_date.is_(None))
        )
        total_assigned: float = float(await self.db.scalar(assigned_stmt) or 0)

        utilization = (total_assigned / total_available * 100) if total_available > 0 else 0.0

        return CapacityDTO(
            total_available_hours=total_available,
            total_assigned_hours=total_assigned,
            utilization_percentage=round(utilization, 1),
        )

    async def _applications_funnel(self) -> ApplicationsFunnelDTO:
        stmt = select(
            ProjectApplication.status,
            func.count(ProjectApplication.id),
        ).group_by(ProjectApplication.status)
        result = await self.db.execute(stmt)
        rows = result.all()

        counts: dict[str, int] = {s.value: 0 for s in ApplicationStatus}
        for status, count in rows:
            counts[status.value] = count

        return ApplicationsFunnelDTO(
            pending=counts.get("PENDING", 0),
            under_review=counts.get("UNDER_REVIEW", 0),
            approved=counts.get("APPROVED", 0),
            rejected=counts.get("REJECTED", 0),
            assigned=counts.get("ASSIGNED", 0),
            withdrawn=counts.get("WITHDRAWN", 0),
        )

    async def _open_roles(self) -> list[OpenRoleDTO]:
        # Count assignments per role
        filled_subq = (
            select(
                ProjectAssignment.project_role_id,
                func.count(ProjectAssignment.id).label("filled"),
            )
            .where(ProjectAssignment.end_date.is_(None))
            .group_by(ProjectAssignment.project_role_id)
            .subquery()
        )

        # Count required skills per role
        skills_subq = (
            select(
                ProjectNeedSkill.project_role_id,
                func.count(ProjectNeedSkill.id).label("skills_count"),
            )
            .group_by(ProjectNeedSkill.project_role_id)
            .subquery()
        )

        stmt = (
            select(
                Project.name.label("project_name"),
                ProjectRole.title.label("role_title"),
                ProjectRole.headcount,
                func.coalesce(filled_subq.c.filled, 0).label("filled"),
                func.coalesce(skills_subq.c.skills_count, 0).label("required_skills_count"),
            )
            .join(Project, ProjectRole.project_id == Project.id)
            .outerjoin(filled_subq, filled_subq.c.project_role_id == ProjectRole.id)
            .outerjoin(skills_subq, skills_subq.c.project_role_id == ProjectRole.id)
            .where(ProjectRole.status == ProjectNeedStatus.OPEN)
            .order_by((ProjectRole.headcount - func.coalesce(filled_subq.c.filled, 0)).desc())
            .limit(5)
        )
        result = await self.db.execute(stmt)

        return [
            OpenRoleDTO(
                project_name=row.project_name,
                role_title=row.role_title,
                headcount=row.headcount,
                filled=row.filled,
                required_skills_count=row.required_skills_count,
            )
            for row in result.all()
        ]

    async def _skill_demand_gap(self) -> list[SkillDemandDTO]:
        # CTE: demand — count of times each skill appears in OPEN project roles
        demand_cte = (
            select(
                ProjectNeedSkill.skill_id,
                func.count(ProjectNeedSkill.id).label("demand_count"),
            )
            .join(ProjectRole, ProjectNeedSkill.project_role_id == ProjectRole.id)
            .where(ProjectRole.status == ProjectNeedStatus.OPEN)
            .group_by(ProjectNeedSkill.skill_id)
            .cte("demand")
        )

        # CTE: supply — count of collaborators with each skill
        supply_cte = (
            select(
                CollaboratorSkill.skill_id,
                func.count(CollaboratorSkill.id).label("supply_count"),
            )
            .group_by(CollaboratorSkill.skill_id)
            .cte("supply")
        )

        stmt = (
            select(
                Skill.name.label("skill_name"),
                func.coalesce(demand_cte.c.demand_count, 0).label("demand_count"),
                func.coalesce(supply_cte.c.supply_count, 0).label("supply_count"),
            )
            .join(demand_cte, demand_cte.c.skill_id == Skill.id)
            .outerjoin(supply_cte, supply_cte.c.skill_id == Skill.id)
            .order_by(
                (func.coalesce(demand_cte.c.demand_count, 0) - func.coalesce(supply_cte.c.supply_count, 0)).desc()
            )
            .limit(10)
        )
        result = await self.db.execute(stmt)

        return [
            SkillDemandDTO(
                skill_name=row.skill_name,
                demand_count=row.demand_count,
                supply_count=row.supply_count,
            )
            for row in result.all()
        ]

    async def _pending_actions(self) -> PendingActionsDTO:
        skill_requests = await self.db.scalar(
            select(func.count(SkillRequest.id)).where(
                SkillRequest.status == SkillRequestStatus.PENDING
            )
        ) or 0

        training_verifications = await self.db.scalar(
            select(func.count(TrainingEnrollment.id)).where(
                TrainingEnrollment.status == EnrollmentStatus.PENDING_VERIFICATION
            )
        ) or 0

        pending_applications = await self.db.scalar(
            select(func.count(ProjectApplication.id)).where(
                ProjectApplication.status == ApplicationStatus.PENDING
            )
        ) or 0

        return PendingActionsDTO(
            skill_requests=skill_requests,
            training_verifications=training_verifications,
            pending_applications=pending_applications,
        )

    async def _projects_by_status(self) -> dict[str, int]:
        stmt = select(
            Project.status, func.count(Project.id)
        ).group_by(Project.status)
        result = await self.db.execute(stmt)
        rows = result.all()

        summary: dict[str, int] = {status.value: 0 for status in ProjectStatus}
        for status, count in rows:
            summary[status.value] = count
        return summary
