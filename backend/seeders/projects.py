"""Project seeder with capacity-rich demo data.

Creates 3 projects with a mix of OPEN, FULFILLED, and DRAFT roles.
Youssef is already assigned to a FULFILLED role (demonstrating 20h/32h capacity usage).
Multiple open roles remain for marketplace demo.
"""

from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.project import Project, ProjectRole, ProjectNeedSkill
from app.database.models.collaborator import ProjectAssignment
from app.database.models.enum import ProjectStatus, ProjectNeedStatus
from seeders.constants import (
    PROJECT_GREENCONNECT_ID,
    PROJECT_AIFLOW_ID,
    PROJECT_DATAPIPE_ID,
    COLLAB_KARIM_ID,
    COLLAB_INES_ID,
    COLLAB_YOUSSEF_ID,
    HR_ID,
)
from datetime import date


async def seed_projects(session: AsyncSession, skill_map: dict[str, int]):
    print("Seeding Projects, Roles, and Assignments...")

    # ═══════════════════════════════════════════════════════════════════════
    # 1. GreenConnect IoT — Led by Ines
    #    - "Cloud Infrastructure Architect" role: OPEN, published, 20h/week
    #    - This is the role Karim will apply to (gap scenario with K8s L2→L4)
    # ═══════════════════════════════════════════════════════════════════════
    greenconnect = Project(
        id=PROJECT_GREENCONNECT_ID,
        name="GreenConnect IoT",
        description="A sustainable agriculture platform using IoT sensors to optimize water usage and crop health. Integrated with Orange's 5G network.",
        start_date=date(2025, 6, 1),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_INES_ID,
        created_by_id=HR_ID
    )
    session.add(greenconnect)
    await session.flush()

    # Role 1: OPEN for marketplace (target for Karim's application)
    k8s_role = ProjectRole(
        project_id=PROJECT_GREENCONNECT_ID,
        title="Cloud Infrastructure Architect",
        description="Responsible for managing the Kubernetes clusters and ensuring high availability of the IoT data pipeline. REQUIRED: Kubernetes Proficiency Level 4.",
        status=ProjectNeedStatus.OPEN,
        is_published=True,
        hours_per_week=20,
        start_date=date(2025, 6, 1)
    )
    session.add(k8s_role)
    await session.flush()

    session.add(ProjectNeedSkill(project_role_id=k8s_role.id, skill_id=skill_map["Kubernetes"]))
    session.add(ProjectNeedSkill(project_role_id=k8s_role.id, skill_id=skill_map["Docker"]))

    # Role 2: FULFILLED — Youssef already assigned (20h/week of his 32h capacity)
    devops_role = ProjectRole(
        project_id=PROJECT_GREENCONNECT_ID,
        title="DevOps Engineer",
        description="CI/CD pipeline management and infrastructure monitoring for the IoT platform.",
        status=ProjectNeedStatus.FULFILLED,
        is_published=False,
        hours_per_week=20,
        start_date=date(2025, 6, 1)
    )
    session.add(devops_role)
    await session.flush()

    session.add(ProjectNeedSkill(project_role_id=devops_role.id, skill_id=skill_map["Docker"]))
    session.add(ProjectNeedSkill(project_role_id=devops_role.id, skill_id=skill_map["AWS"]))

    # Assignment: Youssef → DevOps Engineer (active, no end_date)
    youssef_assignment = ProjectAssignment(
        collaborator_id=COLLAB_YOUSSEF_ID,
        project_role_id=devops_role.id,
        assigned_by_id=HR_ID,
    )
    session.add(youssef_assignment)

    # ═══════════════════════════════════════════════════════════════════════
    # 2. AIFlow Automation — Led by Karim
    #    - "MLOps Engineer" role: OPEN, published, 20h/week
    #    - Karim leads this project (shows in "Projects I Lead" dashboard)
    # ═══════════════════════════════════════════════════════════════════════
    aiflow = Project(
        id=PROJECT_AIFLOW_ID,
        name="AIFlow Automation",
        description="Internal document processing automation using LLMs and computer vision to streamline administrative workflows.",
        start_date=date(2025, 8, 1),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_KARIM_ID,
        created_by_id=HR_ID
    )
    session.add(aiflow)
    await session.flush()

    ml_role = ProjectRole(
        project_id=PROJECT_AIFLOW_ID,
        title="MLOps Engineer",
        description="Deployment and monitoring of LLM models. Focus on scalability and performance.",
        status=ProjectNeedStatus.OPEN,
        is_published=True,
        hours_per_week=20,
        start_date=date(2025, 8, 1)
    )
    session.add(ml_role)
    await session.flush()

    session.add(ProjectNeedSkill(project_role_id=ml_role.id, skill_id=skill_map["Python"]))
    session.add(ProjectNeedSkill(project_role_id=ml_role.id, skill_id=skill_map["Docker"]))

    # Draft role — not yet published
    fe_role = ProjectRole(
        project_id=PROJECT_AIFLOW_ID,
        title="Frontend Developer",
        description="Build the internal admin dashboard for the AIFlow pipeline monitoring.",
        status=ProjectNeedStatus.DRAFT,
        is_published=False,
        hours_per_week=15,
        start_date=date(2025, 9, 1)
    )
    session.add(fe_role)
    await session.flush()

    session.add(ProjectNeedSkill(project_role_id=fe_role.id, skill_id=skill_map["React"]))
    session.add(ProjectNeedSkill(project_role_id=fe_role.id, skill_id=skill_map["TypeScript"]))

    # ═══════════════════════════════════════════════════════════════════════
    # 3. DataPipe ETL — Led by Ines (second project she leads)
    #    - "Data Pipeline Engineer" role: FULFILLED with Karim assigned (25h)
    #    - This makes Karim's dashboard show: 25h allocated out of 40h
    # ═══════════════════════════════════════════════════════════════════════
    datapipe = Project(
        id=PROJECT_DATAPIPE_ID,
        name="DataPipe ETL Platform",
        description="Enterprise-grade ETL platform for unified customer data processing across Orange Group subsidiaries.",
        start_date=date(2025, 5, 1),
        end_date=date(2026, 3, 31),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_INES_ID,
        created_by_id=HR_ID
    )
    session.add(datapipe)
    await session.flush()

    pipeline_role = ProjectRole(
        project_id=PROJECT_DATAPIPE_ID,
        title="Data Pipeline Engineer",
        description="Design and maintain the core ETL pipelines using Python, PostgreSQL, and Node.js.",
        status=ProjectNeedStatus.FULFILLED,
        is_published=False,
        hours_per_week=25,
        start_date=date(2025, 5, 1),
        end_date=date(2026, 3, 31),
    )
    session.add(pipeline_role)
    await session.flush()

    session.add(ProjectNeedSkill(project_role_id=pipeline_role.id, skill_id=skill_map["Python"]))
    session.add(ProjectNeedSkill(project_role_id=pipeline_role.id, skill_id=skill_map["PostgreSQL"]))
    session.add(ProjectNeedSkill(project_role_id=pipeline_role.id, skill_id=skill_map["Node.js"]))

    # Assignment: Karim → Data Pipeline Engineer (active, 25h/week)
    karim_assignment = ProjectAssignment(
        collaborator_id=COLLAB_KARIM_ID,
        project_role_id=pipeline_role.id,
        assigned_by_id=HR_ID,
    )
    session.add(karim_assignment)

    print(
        "  Seeded 3 projects, 5 roles (2 FULFILLED + 2 OPEN + 1 DRAFT), "
        "2 active assignments."
    )
    return k8s_role.id  # Returning the role ID for Karim's application
