"""Collaborator capacity dashboard service."""

from __future__ import annotations

import uuid

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ProjectNeedStatus, ProjectStatus
from app.database.models.project import Project, ProjectRole
from app.database.models.user import User
from app.schemas.auth import Claims
from app.schemas.collaborator.capacity import (
    CapacityDashboardOut,
    EngagementOut,
    LedProjectOut,
)


class CollaboratorCapacityService:
    """Computes and returns the collaborator's capacity dashboard."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_dashboard(self, claims: Claims) -> CapacityDashboardOut:
        collaborator_id = claims.user_id

        # 1. Get per-collaborator max capacity
        cap_stmt = select(Collaborator.weekly_capacity_hours).where(
            Collaborator.id == collaborator_id
        )
        total_hours = (await self.db.execute(cap_stmt)).scalar_one()

        # 2. Active engagements: assignments where end_date IS NULL and role is FULFILLED
        engagements_stmt = (
            select(ProjectAssignment, ProjectRole, Project)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .join(Project, ProjectRole.project_id == Project.id)
            .where(
                ProjectAssignment.collaborator_id == collaborator_id,
                ProjectAssignment.end_date.is_(None),
                ProjectRole.status == ProjectNeedStatus.FULFILLED,
                Project.status == ProjectStatus.ACTIVE,
            )
            .order_by(ProjectAssignment.assigned_at.desc())
        )
        engagements_result = await self.db.execute(engagements_stmt)
        engagements_rows = engagements_result.all()

        # Batch-load lead names for all engagement projects
        project_ids = list({row[2].id for row in engagements_rows})
        lead_name_map: dict[uuid.UUID, str | None] = {}
        if project_ids:
            lead_stmt = (
                select(Project.id, User.first_name, User.last_name)
                .join(Collaborator, Project.lead_id == Collaborator.id)
                .join(User, Collaborator.id == User.id)
                .where(Project.id.in_(project_ids))
            )
            lead_result = await self.db.execute(lead_stmt)
            for row in lead_result.all():
                lead_name_map[row[0]] = f"{row[1] or ''} {row[2] or ''}".strip() or None

        active_engagements: list[EngagementOut] = []
        allocated_hours = 0

        for assignment, role, project in engagements_rows:
            allocated_hours += role.hours_per_week
            active_engagements.append(
                EngagementOut(
                    assignment_id=assignment.id,
                    project_id=project.id,
                    project_name=project.name,
                    role_title=role.title,
                    hours_per_week=role.hours_per_week,
                    start_date=role.start_date,
                    end_date=role.end_date,
                    project_status=project.status,
                    lead_name=lead_name_map.get(project.id),
                )
            )

        # 3. Projects this collaborator leads
        led_stmt = (
            select(Project)
            .where(
                Project.lead_id == collaborator_id,
                Project.status == ProjectStatus.ACTIVE,
            )
            .order_by(Project.created_at.desc())
        )
        led_result = await self.db.execute(led_stmt)
        led_projects_orm = led_result.scalars().all()

        led_projects: list[LedProjectOut] = []
        if led_projects_orm:
            led_project_ids = [p.id for p in led_projects_orm]

            # Batch query for role counts + team stats
            stats_stmt = (
                select(
                    ProjectRole.project_id,
                    func.count(ProjectRole.id).label("roles_count"),
                    func.sum(
                        case(
                            (ProjectRole.status == ProjectNeedStatus.FULFILLED, 1),
                            else_=0,
                        )
                    ).label("fulfilled_count"),
                )
                .where(
                    ProjectRole.project_id.in_(led_project_ids),
                    ProjectRole.status != ProjectNeedStatus.CANCELLED,
                )
                .group_by(ProjectRole.project_id)
            )
            stats_result = await self.db.execute(stats_stmt)
            stats_map: dict[uuid.UUID, dict[str, int]] = {}
            for row in stats_result.all():
                stats_map[row.project_id] = {
                    "roles_count": row.roles_count or 0,
                    "fulfilled_count": row.fulfilled_count or 0,
                }

            # Batch query for team counts + total allocated hours
            team_stmt = (
                select(
                    ProjectRole.project_id,
                    func.count(ProjectAssignment.id).label("team_count"),
                    func.coalesce(func.sum(ProjectRole.hours_per_week), 0).label(
                        "total_hours"
                    ),
                )
                .select_from(ProjectAssignment)
                .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
                .where(
                    ProjectRole.project_id.in_(led_project_ids),
                    ProjectAssignment.end_date.is_(None),
                )
                .group_by(ProjectRole.project_id)
            )
            team_result = await self.db.execute(team_stmt)
            team_map: dict[uuid.UUID, dict[str, int]] = {}
            for row in team_result.all():
                team_map[row.project_id] = {
                    "team_count": row.team_count or 0,
                    "total_hours": row.total_hours or 0,
                }

            for proj in led_projects_orm:
                stats = stats_map.get(proj.id, {"roles_count": 0, "fulfilled_count": 0})
                team = team_map.get(proj.id, {"team_count": 0, "total_hours": 0})

                led_projects.append(
                    LedProjectOut(
                        project_id=proj.id,
                        project_name=proj.name,
                        status=proj.status,
                        team_count=team["team_count"],
                        total_allocated_hours=team["total_hours"],
                        roles_count=stats["roles_count"],
                        fulfilled_count=stats["fulfilled_count"],
                    )
                )

        available_hours = max(0, total_hours - allocated_hours)

        return CapacityDashboardOut(
            total_hours=total_hours,
            allocated_hours=allocated_hours,
            available_hours=available_hours,
            active_engagements=active_engagements,
            led_projects=led_projects,
        )
