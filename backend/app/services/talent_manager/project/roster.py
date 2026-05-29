"""HR project team roster service."""

from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.database.models.collaborator import Collaborator, ProjectAssignment
from app.database.models.enum import ProjectNeedStatus
from app.database.models.project import Project, ProjectRole
from app.database.models.user import User
from app.schemas.talent_manager.collaborator import CollaboratorTinyOut
from app.schemas.talent_manager.project.roster import RosterMemberOut, TeamRosterOut


class TMRosterService:
    """Provides team roster data for a project."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_roster(self, project_id: uuid.UUID) -> TeamRosterOut:
        # Verify project exists
        project_stmt = select(Project.id).where(Project.id == project_id)
        project = (await self.db.execute(project_stmt)).scalar_one_or_none()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Project not found",
            )

        # Load all active assignments for this project
        stmt = (
            select(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .options(
                joinedload(ProjectAssignment.collaborator)
                .joinedload(Collaborator.user)
                .joinedload(User.job_position),
                joinedload(ProjectAssignment.project_role),
            )
            .where(
                ProjectRole.project_id == project_id,
                ProjectAssignment.end_date.is_(None),
            )
            .order_by(ProjectAssignment.assigned_at.desc())
        )
        result = await self.db.execute(stmt)
        assignments = result.scalars().unique().all()

        if not assignments:
            return TeamRosterOut(members=[], total_allocated_hours=0)

        # Batch: get total allocated hours per collaborator (across ALL projects)
        collab_ids = list({a.collaborator_id for a in assignments})

        total_hours_stmt = (
            select(
                ProjectAssignment.collaborator_id,
                func.coalesce(func.sum(ProjectRole.hours_per_week), 0).label(
                    "total_hours"
                ),
            )
            .select_from(ProjectAssignment)
            .join(ProjectRole, ProjectAssignment.project_role_id == ProjectRole.id)
            .where(
                ProjectAssignment.collaborator_id.in_(collab_ids),
                ProjectAssignment.end_date.is_(None),
                ProjectRole.status == ProjectNeedStatus.FULFILLED,
            )
            .group_by(ProjectAssignment.collaborator_id)
        )
        hours_result = await self.db.execute(total_hours_stmt)
        hours_map: dict[uuid.UUID, int] = {}
        for row in hours_result.all():
            hours_map[row.collaborator_id] = int(row.total_hours)

        # Build roster members
        members: list[RosterMemberOut] = []
        project_total = 0

        for assignment in assignments:
            collab = assignment.collaborator
            user = collab.user
            role = assignment.project_role
            total_allocated = hours_map.get(collab.id, 0)
            max_cap = collab.weekly_capacity_hours
            available = max(0, max_cap - total_allocated)

            # Capacity status thresholds
            if total_allocated > max_cap:
                cap_status = "OVER_ALLOCATED"
            elif total_allocated < max_cap * 0.4:
                cap_status = "UNDER_UTILIZED"
            else:
                cap_status = "NORMAL"

            position_title = user.job_position.title if user.job_position else None

            members.append(
                RosterMemberOut(
                    assignment_id=assignment.id,
                    role_id=role.id,
                    collaborator=CollaboratorTinyOut(
                        id=collab.id,
                        first_name=user.first_name,
                        last_name=user.last_name,
                        image_url=user.image_url,
                        email=user.email,
                        current_position_title=position_title,
                    ),
                    role_title=role.title,
                    hours_per_week=role.hours_per_week,
                    assigned_at=assignment.assigned_at,
                    capacity_status=cap_status,
                    total_allocated_hours=total_allocated,
                    available_hours=available,
                )
            )
            project_total += role.hours_per_week

        return TeamRosterOut(
            members=members,
            total_allocated_hours=project_total,
        )
