"""Project seeder with capacity-rich demo data.

Creates 3 projects with a mix of OPEN, FULFILLED, and DRAFT roles.
Demonstrates 1:N assignment cardinality:
  - GreenConnect K8s role: headcount=2, 1 slot filled (Youssef), 1 open for marketplace
  - GreenConnect DevOps:   headcount=1, fulfilled by Ines (15h/40h capacity)
  - DataPipe Pipeline:     headcount=1, fulfilled by Karim (20h/40h capacity)
  - AIFlow MLOps:          headcount=2, open for marketplace (demonstrates multi-slot)
  - AIFlow Frontend:       headcount=1, draft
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
    TALENT_MANAGER_ID,
)
from datetime import date


async def seed_projects(session: AsyncSession, skill_map: dict[str, int]):
    print("Seeding Projects, Roles, and Assignments...")

    # ═══════════════════════════════════════════════════════════════════════
    # 1. GreenConnect IoT — Led by Ines
    #    - "Cloud Infrastructure Architect" role: headcount=2, OPEN, 1 slot filled
    #      → Youssef fills 1 slot, Karim can apply to fill the second
    #    - "DevOps Engineer" role: headcount=1, FULFILLED, Youssef assigned (20h/wk)
    # ═══════════════════════════════════════════════════════════════════════
    greenconnect = Project(
        id=PROJECT_GREENCONNECT_ID,
        name="GreenConnect IoT",
        description="A sustainable agriculture platform using IoT sensors to optimize water usage and crop health. Integrated with Orange's 5G network.",
        start_date=date(2025, 6, 1),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_INES_ID,
        created_by_id=TALENT_MANAGER_ID,
    )
    session.add(greenconnect)
    await session.flush()

    # Role 1: OPEN for marketplace — headcount=2, 1 already assigned
    # This is the target for Karim's application (gap scenario with K8s L2→L4)
    k8s_role = ProjectRole(
        project_id=PROJECT_GREENCONNECT_ID,
        title="Cloud Infrastructure Architect",
        description="Responsible for managing the Kubernetes clusters and ensuring high availability of the IoT data pipeline. REQUIRED: Kubernetes Proficiency Level 4.",
        status=ProjectNeedStatus.OPEN,
        is_published=True,
        hours_per_week=20,
        headcount=2,
        start_date=date(2025, 6, 1),
    )
    session.add(k8s_role)
    await session.flush()

    session.add(
        ProjectNeedSkill(project_role_id=k8s_role.id, skill_id=skill_map["Kubernetes"])
    )
    session.add(
        ProjectNeedSkill(project_role_id=k8s_role.id, skill_id=skill_map["Docker"])
    )

    # Pre-fill 1 slot with Youssef to showcase partially-filled 1:N role
    youssef_k8s_assignment = ProjectAssignment(
        collaborator_id=COLLAB_YOUSSEF_ID,
        project_role_id=k8s_role.id,
        assigned_by_id=TALENT_MANAGER_ID,
    )
    session.add(youssef_k8s_assignment)

    # Role 2: FULFILLED — Ines already assigned (15h/week of her 40h capacity)
    devops_role = ProjectRole(
        project_id=PROJECT_GREENCONNECT_ID,
        title="DevOps Engineer",
        description="CI/CD pipeline management and infrastructure monitoring for the IoT platform.",
        status=ProjectNeedStatus.FULFILLED,
        is_published=False,
        hours_per_week=15,
        headcount=1,
        start_date=date(2025, 6, 1),
    )
    session.add(devops_role)
    await session.flush()

    session.add(
        ProjectNeedSkill(
            project_role_id=devops_role.id, skill_id=skill_map["Docker"]
        )
    )
    session.add(
        ProjectNeedSkill(project_role_id=devops_role.id, skill_id=skill_map["AWS"])
    )

    # Assignment: Ines → DevOps Engineer (active, no end_date)
    ines_devops_assignment = ProjectAssignment(
        collaborator_id=COLLAB_INES_ID,
        project_role_id=devops_role.id,
        assigned_by_id=TALENT_MANAGER_ID,
    )
    session.add(ines_devops_assignment)

    # ═══════════════════════════════════════════════════════════════════════
    # 2. AIFlow Automation — Led by Karim
    #    - "MLOps Engineer" role: headcount=2, OPEN, published (multi-slot marketplace)
    #    - "Frontend Developer" role: headcount=1, DRAFT
    # ═══════════════════════════════════════════════════════════════════════
    aiflow = Project(
        id=PROJECT_AIFLOW_ID,
        name="AIFlow Automation",
        description="Internal document processing automation using LLMs and computer vision to streamline administrative workflows.",
        start_date=date(2025, 8, 1),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_KARIM_ID,
        created_by_id=TALENT_MANAGER_ID,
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
        headcount=2,
        start_date=date(2025, 8, 1),
    )
    session.add(ml_role)
    await session.flush()

    session.add(
        ProjectNeedSkill(project_role_id=ml_role.id, skill_id=skill_map["Python"])
    )
    session.add(
        ProjectNeedSkill(project_role_id=ml_role.id, skill_id=skill_map["Docker"])
    )

    # Draft role — not yet published
    fe_role = ProjectRole(
        project_id=PROJECT_AIFLOW_ID,
        title="Frontend Developer",
        description="Build the internal admin dashboard for the AIFlow pipeline monitoring.",
        status=ProjectNeedStatus.DRAFT,
        is_published=False,
        hours_per_week=15,
        headcount=1,
        start_date=date(2025, 9, 1),
    )
    session.add(fe_role)
    await session.flush()

    session.add(
        ProjectNeedSkill(project_role_id=fe_role.id, skill_id=skill_map["React"])
    )
    session.add(
        ProjectNeedSkill(
            project_role_id=fe_role.id, skill_id=skill_map["TypeScript"]
        )
    )

    # ═══════════════════════════════════════════════════════════════════════
    # 3. DataPipe ETL — Led by Ines (second project she leads)
    #    - "Data Pipeline Engineer" role: headcount=1, FULFILLED with Karim assigned
    #    - This makes Karim's dashboard show: 20h allocated out of 40h
    #      → leaves 20h free, exactly enough for the GreenConnect K8s role
    # ═══════════════════════════════════════════════════════════════════════
    datapipe = Project(
        id=PROJECT_DATAPIPE_ID,
        name="DataPipe ETL Platform",
        description="Enterprise-grade ETL platform for unified customer data processing across Orange Group subsidiaries.",
        start_date=date(2025, 5, 1),
        end_date=date(2026, 3, 31),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_INES_ID,
        created_by_id=TALENT_MANAGER_ID,
    )
    session.add(datapipe)
    await session.flush()

    pipeline_role = ProjectRole(
        project_id=PROJECT_DATAPIPE_ID,
        title="Data Pipeline Engineer",
        description="Design and maintain the core ETL pipelines using Python, PostgreSQL, and Node.js.",
        status=ProjectNeedStatus.FULFILLED,
        is_published=False,
        hours_per_week=20,
        headcount=1,
        start_date=date(2025, 5, 1),
        end_date=date(2026, 3, 31),
    )
    session.add(pipeline_role)
    await session.flush()

    session.add(
        ProjectNeedSkill(
            project_role_id=pipeline_role.id, skill_id=skill_map["Python"]
        )
    )
    session.add(
        ProjectNeedSkill(
            project_role_id=pipeline_role.id, skill_id=skill_map["PostgreSQL"]
        )
    )
    session.add(
        ProjectNeedSkill(
            project_role_id=pipeline_role.id, skill_id=skill_map["Node.js"]
        )
    )

    # Assignment: Karim → Data Pipeline Engineer (active, 20h/week)
    karim_assignment = ProjectAssignment(
        collaborator_id=COLLAB_KARIM_ID,
        project_role_id=pipeline_role.id,
        assigned_by_id=TALENT_MANAGER_ID,
    )
    session.add(karim_assignment)

    print(
        "  Seeded 3 projects, 5 roles "
        "(2 FULFILLED + 2 OPEN + 1 DRAFT), "
        "3 active assignments (Karim→DataPipe, Youssef→GreenConnect K8s, Ines→GreenConnect DevOps)."
    )
    return k8s_role.id  # Returning the role ID for Karim's application
