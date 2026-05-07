from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models.project import Project, ProjectRole, ProjectNeedSkill
from app.database.models.enum import ProjectStatus, ProjectNeedStatus
from seeders.constants import PROJECT_GREENCONNECT_ID, PROJECT_AIFLOW_ID, COLLAB_KARIM_ID, COLLAB_INES_ID, HR_ID
from datetime import date, datetime
import uuid

async def seed_projects(session: AsyncSession, skill_map: dict[str, int]):
    print("Seeding Projects and Roles...")

    # 1. GreenConnect Project
    greenconnect = Project(
        id=PROJECT_GREENCONNECT_ID,
        name="GreenConnect IoT",
        description="A sustainable agriculture platform using IoT sensors to optimize water usage and crop health. Integrated with Orange's 5G network.",
        start_date=date(2025, 6, 1),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_INES_ID, # Ines is the lead
        created_by_id=HR_ID
    )
    session.add(greenconnect)
    await session.flush()

    # Roles for GreenConnect
    k8s_role = ProjectRole(
        project_id=PROJECT_GREENCONNECT_ID,
        title="Cloud Infrastructure Architect",
        description="Responsible for managing the Kubernetes clusters and ensuring high availability of the IoT data pipeline. REQUIRED: Kubernetes Proficiency Level 4.",
        status=ProjectNeedStatus.OPEN,
        is_published=True,
        hours_per_week=40,
        start_date=date(2025, 6, 1)
    )
    session.add(k8s_role)
    await session.flush()

    # Skill for this role
    k8s_need = ProjectNeedSkill(
        project_role_id=k8s_role.id,
        skill_id=skill_map["Kubernetes"]
    )
    session.add(k8s_need)

    # 2. AIFlow Project
    aiflow = Project(
        id=PROJECT_AIFLOW_ID,
        name="AIFlow Automation",
        description="Internal document processing automation using LLMs and computer vision to streamline administrative workflows.",
        start_date=date(2025, 8, 1),
        status=ProjectStatus.ACTIVE,
        lead_id=COLLAB_KARIM_ID, # Karim is the lead
        created_by_id=HR_ID
    )
    session.add(aiflow)
    await session.flush()

    # Roles for AIFlow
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

    # Skill for this role
    py_need = ProjectNeedSkill(
        project_role_id=ml_role.id,
        skill_id=skill_map["Python"]
    )
    session.add(py_need)

    print("Projects and roles seeded.")
    return k8s_role.id # Returning the role ID for Karim's application
