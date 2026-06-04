"""
SOFCLIMB DEMO DATA SEEDER
═══════════════════════════
Seeds comprehensive demo data for screenshot-ready collaborator overview:
  • Skills for Yahia (verified + unverified, multiple origins)
  • 6 Real Sofrecom-style Projects with 3+ Roles each
  • Project role skill requirements (project_need_skills)
  • Applications from Yahia (various statuses)
  • One active assignment for Yahia
  • Training catalog items for gap-filling recommendations
  • Enrollments from Yahia

Depends on: seed_all.py having been executed first (users, categories, skills exist).
"""

from __future__ import annotations

import uuid
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.application import ProjectApplication
from app.database.models.collaborator import CollaboratorSkill, ProjectAssignment
from app.database.models.contact_info import ContactInformation
from app.database.models.education import Education
from app.database.models.work_experience import WorkExperience
from app.database.models.enum import (
    ApplicationStatus,
    MobilityStatus,
    ProjectNeedStatus,
    ProjectStatus,
    SkillOrigin,
    TrainingType,
)
from app.database.models.project import Project, ProjectNeedSkill, ProjectRole
from app.database.models.skill import Skill
from app.database.models.training_catalog import TrainingCatalog, TrainingCatalogSkill
from app.database.models.category import Category
from seeders.constants import (
    COLLAB_ANAS_ID,
    COLLAB_YAHIA_ID,
    COLLAB_SARAH_ID,
    COLLAB_KARIM_ID,
    COLLAB_NOUR_ID,
    COLLAB_OMAR_ID,
    COLLAB_LINA_ID,
    COLLAB_MEHDI_ID,
    COLLAB_AMIRA_ID,
    COLLAB_YOUSSEF_ID,
    TALENT_MANAGER_ID,
)

_now = datetime.now(timezone.utc)

# ── Fixed UUIDs for Projects ──────────────────────────────────────────────────
PROJECT_ERP_ID = uuid.UUID("10000000-0000-0000-0000-000000000001")
PROJECT_5G_ID = uuid.UUID("10000000-0000-0000-0000-000000000002")
PROJECT_CX_ID = uuid.UUID("10000000-0000-0000-0000-000000000003")
PROJECT_FRAUD_ID = uuid.UUID("10000000-0000-0000-0000-000000000004")
PROJECT_DEVOPS_ID = uuid.UUID("10000000-0000-0000-0000-000000000005")
PROJECT_BSS_ID = uuid.UUID("10000000-0000-0000-0000-000000000006")

# ── Fixed UUIDs for Training Catalog ─────────────────────────────────────────
TRAINING_REACT_ADV_ID = uuid.UUID("20000000-0000-0000-0000-000000000001")
TRAINING_K8S_ID = uuid.UUID("20000000-0000-0000-0000-000000000002")
TRAINING_ML_BASICS_ID = uuid.UUID("20000000-0000-0000-0000-000000000003")
TRAINING_5G_ARCH_ID = uuid.UUID("20000000-0000-0000-0000-000000000004")
TRAINING_AGILE_ID = uuid.UUID("20000000-0000-0000-0000-000000000005")
TRAINING_CLOUD_SEC_ID = uuid.UUID("20000000-0000-0000-0000-000000000006")
TRAINING_FASTAPI_ID = uuid.UUID("20000000-0000-0000-0000-000000000007")
TRAINING_SPARK_ID = uuid.UUID("20000000-0000-0000-0000-000000000008")


async def _build_skill_map(session: AsyncSession) -> dict[str, int]:
    """Build skill name → id map from existing skills."""
    result = await session.execute(select(Skill.id, Skill.name))
    return {row.name: row.id for row in result.all()}


async def _build_category_map(session: AsyncSession) -> dict[str, int]:
    """Build category name → id map."""
    result = await session.execute(select(Category.id, Category.name))
    return {row.name: row.id for row in result.all()}


async def seed_yahia_skills(session: AsyncSession, skill_map: dict[str, int]) -> None:
    """Seed Yahia with a realistic mix of verified/unverified skills at various levels."""

    yahia_skills = [
        # ─── Strong skills (verified by TM) ───────────────────────────────
        {"name": "Python (FastAPI/Django)", "level": 4, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 45},
        {"name": "React.js & Next.js", "level": 4, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 42},
        {"name": "TypeScript", "level": 4, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 42},
        {"name": "API Design (REST/GraphQL)", "level": 4, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 40},
        {"name": "Version Control (Git/GitFlow)", "level": 4, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 45},
        {"name": "SQL & Relational Databases (PostgreSQL)", "level": 3, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 38},

        # ─── Mid-level skills (some verified, some not) ──────────────────
        {"name": "ORM Frameworks (SQLAlchemy/Prisma)", "level": 3, "verified": True, "origin": SkillOrigin.MANUAL, "days_ago": 35},
        {"name": "HTML5/CSS3 & Responsive Design", "level": 3, "verified": False, "origin": SkillOrigin.CV_EXTRACTION, "days_ago": 30},
        {"name": "State Management (Redux/Zustand)", "level": 3, "verified": False, "origin": SkillOrigin.CV_EXTRACTION, "days_ago": 30},
        {"name": "Node.js (Express/NestJS)", "level": 3, "verified": False, "origin": SkillOrigin.MANUAL, "days_ago": 28},
        {"name": "Agile Software Development Lifecycle", "level": 3, "verified": False, "origin": SkillOrigin.MANUAL, "days_ago": 25},

        # ─── Learning-phase skills (unverified, lower proficiency) ────────
        {"name": "Docker & Container Runtime", "level": 2, "verified": False, "origin": SkillOrigin.MANUAL, "days_ago": 15},
        {"name": "GitLab CI/CD", "level": 2, "verified": False, "origin": SkillOrigin.MANUAL, "days_ago": 12},
        {"name": "Web Performance Optimization", "level": 2, "verified": False, "origin": SkillOrigin.CV_EXTRACTION, "days_ago": 10},
        {"name": "Test-Driven Development (TDD)", "level": 2, "verified": False, "origin": SkillOrigin.MANUAL, "days_ago": 8},

        # ─── Recently added (for recent_additions display) ───────────────
        {"name": "Microservices Architecture", "level": 2, "verified": False, "origin": SkillOrigin.AI_RECOMMENDATION, "days_ago": 3},
        {"name": "Component Libraries (Shadcn/MUI)", "level": 3, "verified": False, "origin": SkillOrigin.MANUAL, "days_ago": 2},
    ]

    for skill_data in yahia_skills:
        skill_id = skill_map.get(skill_data["name"])
        if skill_id is None:
            print(f"  [WARN] Skill '{skill_data['name']}' not found, skipping.")
            continue

        cs = CollaboratorSkill(
            collaborator_id=COLLAB_YAHIA_ID,
            skill_id=skill_id,
            proficiency_level=skill_data["level"],
            origin=skill_data["origin"],
            is_verified=skill_data["verified"],
            created_at=_now - timedelta(days=skill_data["days_ago"]),
        )
        session.add(cs)

    await session.flush()
    print(f"  [DEMO] Seeded {len(yahia_skills)} skills for Yahia Jouini.")


async def seed_projects_and_roles(
    session: AsyncSession, skill_map: dict[str, int]
) -> dict[str, list[int]]:
    """
    Seed 6 real Sofrecom-style projects with 3+ roles each.
    Returns project_name → [role_ids] mapping.
    """

    projects_data = [
        # ── Project 1: ERP Migration ──────────────────────────────────────
        {
            "id": PROJECT_ERP_ID,
            "name": "Orange ERP Cloud Migration",
            "description": "Migration of legacy on-premise ERP system (SAP) to cloud-native microservices architecture on AWS. Includes redesign of finance, HR, and procurement modules for Orange Tunisia operations.",
            "start_date": date(2026, 4, 1),
            "end_date": date(2026, 12, 31),
            "status": ProjectStatus.ACTIVE,
            "lead_id": COLLAB_OMAR_ID,
            "created_by_id": TALENT_MANAGER_ID,
            "roles": [
                {
                    "title": "Senior Software Engineer",
                    "description": "Design and implement microservices for ERP modules. Lead technical decisions on service decomposition and data migration strategy.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 5, 1),
                    "end_date": date(2026, 12, 31),
                    "skills": [
                        "Python (FastAPI/Django)",
                        "Microservices Architecture",
                        "SQL & Relational Databases (PostgreSQL)",
                        "Docker & Container Runtime",
                        "AWS Core Services (EC2/S3/Lambda)",
                    ],
                },
                {
                    "title": "Frontend Software Engineer",
                    "description": "Build React-based dashboards for ERP modules. Implement responsive UIs for finance reports, HR workflows, and procurement tracking.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 5, 15),
                    "end_date": date(2026, 12, 31),
                    "skills": [
                        "React.js & Next.js",
                        "TypeScript",
                        "State Management (Redux/Zustand)",
                        "HTML5/CSS3 & Responsive Design",
                        "Web Performance Optimization",
                    ],
                },
                {
                    "title": "DevOps Engineer",
                    "description": "Set up CI/CD pipelines, container orchestration, and monitoring for the microservices deployment on AWS EKS.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 4, 15),
                    "end_date": date(2026, 12, 31),
                    "skills": [
                        "Docker & Container Runtime",
                        "Kubernetes Administration",
                        "GitLab CI/CD",
                        "AWS Core Services (EC2/S3/Lambda)",
                        "Monitoring & Observability (Prometheus/Grafana)",
                    ],
                },
                {
                    "title": "Data Migration Specialist",
                    "description": "Plan and execute data migration from SAP HANA to PostgreSQL. Ensure data integrity, transformation logic, and rollback strategies.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 5, 1),
                    "end_date": date(2026, 9, 30),
                    "skills": [
                        "SQL & Relational Databases (PostgreSQL)",
                        "Data Modeling & Warehousing",
                        "ETL/ELT Design Principles",
                        "Python (FastAPI/Django)",
                    ],
                },
            ],
        },
        # ── Project 2: 5G Network Management ─────────────────────────────
        {
            "id": PROJECT_5G_ID,
            "name": "5G Network Monitoring Platform",
            "description": "Real-time 5G network monitoring and analytics platform for Orange Tunisia. Integrates with OSS/BSS systems for proactive fault detection and performance optimization across 5G SA core.",
            "start_date": date(2026, 3, 15),
            "end_date": date(2027, 3, 15),
            "status": ProjectStatus.ACTIVE,
            "lead_id": COLLAB_ANAS_ID,
            "created_by_id": TALENT_MANAGER_ID,
            "roles": [
                {
                    "title": "Backend Software Engineer",
                    "description": "Develop high-throughput data ingestion APIs and event-driven processing for network telemetry data from 5G nodes.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 4, 1),
                    "end_date": date(2027, 3, 15),
                    "skills": [
                        "Python (FastAPI/Django)",
                        "Message Queues (RabbitMQ/Kafka)",
                        "Microservices Architecture",
                        "SQL & Relational Databases (PostgreSQL)",
                        "API Design (REST/GraphQL)",
                    ],
                },
                {
                    "title": "Data Engineer",
                    "description": "Design streaming data pipelines for network KPI aggregation. Build real-time dashboards feeding from Kafka topics into analytics stores.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 1,
                    "start_date": date(2026, 4, 15),
                    "end_date": date(2027, 3, 15),
                    "skills": [
                        "Apache Spark & Distributed Computing",
                        "Streaming Pipelines (Kafka Streams/Flink)",
                        "Data Modeling & Warehousing",
                        "Python (FastAPI/Django)",
                        "Cloud Data Platforms (BigQuery/Redshift/Snowflake)",
                    ],
                },
                {
                    "title": "5G Network Architect",
                    "description": "Provide domain expertise on 5G SA core architecture. Define integration points with monitoring agents and alarm correlation engines.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 25,
                    "headcount": 1,
                    "start_date": date(2026, 3, 15),
                    "end_date": date(2027, 3, 15),
                    "skills": [
                        "5G Standalone (SA) Core",
                        "Network Slicing",
                        "Telecom Standards & Protocols (3GPP)",
                        "Network Architecture & Design",
                    ],
                },
            ],
        },
        # ── Project 3: Digital CX Portal ─────────────────────────────────
        {
            "id": PROJECT_CX_ID,
            "name": "Orange Digital CX Portal",
            "description": "Next-gen customer experience portal for Orange Tunisia subscribers. Self-service account management, usage analytics, AI chatbot integration, and personalized offer recommendations.",
            "start_date": date(2026, 5, 1),
            "end_date": date(2026, 11, 30),
            "status": ProjectStatus.ACTIVE,
            "lead_id": COLLAB_YAHIA_ID,
            "created_by_id": TALENT_MANAGER_ID,
            "roles": [
                {
                    "title": "Full-Stack Software Engineer",
                    "description": "End-to-end development of customer portal features. React frontend with FastAPI backend, real-time usage dashboards and subscription management.",
                    "status": ProjectNeedStatus.FULFILLED,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 3,
                    "start_date": date(2026, 5, 1),
                    "end_date": date(2026, 11, 30),
                    "skills": [
                        "React.js & Next.js",
                        "TypeScript",
                        "Python (FastAPI/Django)",
                        "API Design (REST/GraphQL)",
                        "SQL & Relational Databases (PostgreSQL)",
                    ],
                },
                {
                    "title": "UX/UI Designer",
                    "description": "Design mobile-first customer journeys. Create component library aligned with Orange brand guidelines. Prototype and validate with user testing.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 5, 15),
                    "end_date": date(2026, 11, 30),
                    "skills": [
                        "HTML5/CSS3 & Responsive Design",
                        "Component Libraries (Shadcn/MUI)",
                        "Accessibility (WCAG Compliance)",
                        "User Research & Persona Development",
                    ],
                },
                {
                    "title": "AI/ML Engineer",
                    "description": "Implement AI chatbot and recommendation engine. NLP-based intent classification and collaborative filtering for personalized offers.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 6, 1),
                    "end_date": date(2026, 11, 30),
                    "skills": [
                        "Natural Language Processing (NLP)",
                        "Large Language Models (GPT/Claude/Llama)",
                        "RAG (Retrieval-Augmented Generation)",
                        "Python (FastAPI/Django)",
                    ],
                },
            ],
        },
        # ── Project 4: AI Fraud Detection ────────────────────────────────
        {
            "id": PROJECT_FRAUD_ID,
            "name": "AI-Powered Telecom Fraud Detection",
            "description": "Machine learning platform for real-time fraud detection across Orange Tunisia's billing and network systems. Anomaly detection on CDR records, SIM swap fraud prevention, and revenue assurance.",
            "start_date": date(2026, 2, 1),
            "end_date": date(2026, 10, 31),
            "status": ProjectStatus.ACTIVE,
            "lead_id": COLLAB_NOUR_ID,
            "created_by_id": TALENT_MANAGER_ID,
            "roles": [
                {
                    "title": "ML Engineer",
                    "description": "Develop and deploy fraud detection models. Feature engineering on CDR data, anomaly detection algorithms, and model serving infrastructure.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 2, 15),
                    "end_date": date(2026, 10, 31),
                    "skills": [
                        "Supervised & Unsupervised Learning",
                        "Deep Learning (PyTorch/TensorFlow)",
                        "Feature Engineering & Selection",
                        "Model Deployment & Serving (BentoML/TorchServe)",
                        "Python (FastAPI/Django)",
                    ],
                },
                {
                    "title": "Data Pipeline Engineer",
                    "description": "Build real-time streaming pipelines for CDR ingestion. Kafka-based event processing with sub-second latency requirements.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 1,
                    "start_date": date(2026, 2, 1),
                    "end_date": date(2026, 10, 31),
                    "skills": [
                        "Streaming Pipelines (Kafka Streams/Flink)",
                        "Apache Spark & Distributed Computing",
                        "Data Pipeline Testing & Monitoring",
                        "Python (FastAPI/Django)",
                    ],
                },
                {
                    "title": "Backend Software Engineer",
                    "description": "Build fraud alert management APIs, case investigation dashboard backend, and integration with existing BSS/OSS fraud management modules.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 3, 1),
                    "end_date": date(2026, 10, 31),
                    "skills": [
                        "Python (FastAPI/Django)",
                        "API Design (REST/GraphQL)",
                        "Microservices Architecture",
                        "SQL & Relational Databases (PostgreSQL)",
                        "Message Queues (RabbitMQ/Kafka)",
                    ],
                },
            ],
        },
        # ── Project 5: DevOps Transformation ─────────────────────────────
        {
            "id": PROJECT_DEVOPS_ID,
            "name": "Enterprise DevOps Transformation Program",
            "description": "Organization-wide DevOps maturity uplift for Sofrecom Tunisia. Standardize CI/CD pipelines, implement GitOps, containerize legacy applications, and establish SRE practices across all delivery teams.",
            "start_date": date(2026, 1, 15),
            "end_date": date(2026, 12, 31),
            "status": ProjectStatus.ACTIVE,
            "lead_id": COLLAB_MEHDI_ID,
            "created_by_id": TALENT_MANAGER_ID,
            "roles": [
                {
                    "title": "Senior DevOps Engineer",
                    "description": "Design and implement standardized CI/CD templates. Migrate legacy Jenkins pipelines to GitLab CI/CD with GitOps deployment patterns.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 2, 1),
                    "end_date": date(2026, 12, 31),
                    "skills": [
                        "GitLab CI/CD",
                        "ArgoCD & GitOps",
                        "Docker & Container Runtime",
                        "Kubernetes Administration",
                        "Infrastructure as Code (Terraform/Pulumi)",
                    ],
                },
                {
                    "title": "Cloud Infrastructure Engineer",
                    "description": "Provision and manage multi-cloud infrastructure. Implement IaC with Terraform, manage Kubernetes clusters, and optimize cloud costs.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 1,
                    "start_date": date(2026, 2, 15),
                    "end_date": date(2026, 12, 31),
                    "skills": [
                        "Infrastructure as Code (Terraform/Pulumi)",
                        "AWS Core Services (EC2/S3/Lambda)",
                        "Kubernetes Administration",
                        "Cloud Security & IAM",
                        "Cost Optimization & FinOps",
                    ],
                },
                {
                    "title": "Software Engineer - Platform Tools",
                    "description": "Develop internal developer platform tools. Build self-service deployment portals, CLI tooling, and observability dashboards for engineering teams.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 3, 1),
                    "end_date": date(2026, 12, 31),
                    "skills": [
                        "Python (FastAPI/Django)",
                        "React.js & Next.js",
                        "TypeScript",
                        "Docker & Container Runtime",
                        "Monitoring & Observability (Prometheus/Grafana)",
                    ],
                },
            ],
        },
        # ── Project 6: BSS Modernization ─────────────────────────────────
        {
            "id": PROJECT_BSS_ID,
            "name": "BSS Stack Modernization",
            "description": "Modernization of Orange Tunisia's legacy BSS (Business Support Systems) stack. Decompose monolithic billing, CRM, and order management into event-driven microservices aligned with TM Forum Open APIs.",
            "start_date": date(2026, 3, 1),
            "end_date": date(2027, 6, 30),
            "status": ProjectStatus.ACTIVE,
            "lead_id": COLLAB_YOUSSEF_ID,
            "created_by_id": TALENT_MANAGER_ID,
            "roles": [
                {
                    "title": "Senior Software Engineer - Billing",
                    "description": "Redesign billing engine as event-sourced microservice. Implement usage-based rating, invoice generation, and payment reconciliation.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 4, 1),
                    "end_date": date(2027, 6, 30),
                    "skills": [
                        "Java (Spring Boot)",
                        "Microservices Architecture",
                        "Message Queues (RabbitMQ/Kafka)",
                        "SQL & Relational Databases (PostgreSQL)",
                        "TMF Open APIs (TM Forum)",
                    ],
                },
                {
                    "title": "Integration Software Engineer",
                    "description": "Build API gateway and integration layer for BSS microservices. Implement service orchestration, rate limiting, and contract testing.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 30,
                    "headcount": 1,
                    "start_date": date(2026, 4, 15),
                    "end_date": date(2027, 6, 30),
                    "skills": [
                        "API Design (REST/GraphQL)",
                        "Node.js (Express/NestJS)",
                        "Microservices Architecture",
                        "Service Orchestration & Fulfilment",
                        "Test-Driven Development (TDD)",
                    ],
                },
                {
                    "title": "Frontend Software Engineer",
                    "description": "Build unified CRM dashboard for customer service agents. Real-time customer 360 view, order tracking, and case management interface.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 35,
                    "headcount": 2,
                    "start_date": date(2026, 5, 1),
                    "end_date": date(2027, 6, 30),
                    "skills": [
                        "React.js & Next.js",
                        "TypeScript",
                        "State Management (Redux/Zustand)",
                        "Web Performance Optimization",
                        "Component Libraries (Shadcn/MUI)",
                    ],
                },
                {
                    "title": "Solutions Architect",
                    "description": "Define target architecture for modernized BSS. Lead technical workshops, create architecture decision records, and ensure alignment with TM Forum standards.",
                    "status": ProjectNeedStatus.OPEN,
                    "is_published": True,
                    "hours_per_week": 25,
                    "headcount": 1,
                    "start_date": date(2026, 3, 1),
                    "end_date": date(2027, 6, 30),
                    "skills": [
                        "Software Architecture & Design Patterns",
                        "Microservices Architecture",
                        "TMF Open APIs (TM Forum)",
                        "Service Orchestration & Fulfilment",
                    ],
                },
            ],
        },
    ]

    role_id_map: dict[str, list[int]] = {}

    for proj_data in projects_data:
        project = Project(
            id=proj_data["id"],
            name=proj_data["name"],
            description=proj_data["description"],
            start_date=proj_data["start_date"],
            end_date=proj_data["end_date"],
            status=proj_data["status"],
            lead_id=proj_data["lead_id"],
            created_by_id=proj_data["created_by_id"],
            created_at=_now - timedelta(days=60),
        )
        session.add(project)
        await session.flush()

        role_ids: list[int] = []
        for role_data in proj_data["roles"]:
            role = ProjectRole(
                project_id=project.id,
                title=role_data["title"],
                description=role_data["description"],
                status=role_data["status"],
                is_published=role_data["is_published"],
                hours_per_week=role_data["hours_per_week"],
                headcount=role_data["headcount"],
                start_date=role_data["start_date"],
                end_date=role_data["end_date"],
                created_at=_now - timedelta(days=55),
            )
            session.add(role)
            await session.flush()
            role_ids.append(role.id)

            # Add required skills for this role
            for skill_name in role_data["skills"]:
                skill_id = skill_map.get(skill_name)
                if skill_id is None:
                    print(f"  [WARN] Skill '{skill_name}' not found for role '{role_data['title']}', skipping.")
                    continue
                pns = ProjectNeedSkill(
                    project_role_id=role.id,
                    skill_id=skill_id,
                )
                session.add(pns)

        role_id_map[proj_data["name"]] = role_ids
        await session.flush()

    total_roles = sum(len(ids) for ids in role_id_map.values())
    print(f"  [DEMO] Seeded {len(projects_data)} projects with {total_roles} roles.")
    return role_id_map


async def seed_yahia_assignment(session: AsyncSession, role_id_map: dict[str, list[int]]) -> None:
    """Assign Yahia to the Digital CX Portal (Full-Stack Engineer role) — he leads it."""
    cx_role_ids = role_id_map.get("Orange Digital CX Portal", [])
    if not cx_role_ids:
        print("  [WARN] CX Portal roles not found, skipping assignment.")
        return

    # First role is "Full-Stack Software Engineer"
    assignment = ProjectAssignment(
        collaborator_id=COLLAB_YAHIA_ID,
        project_role_id=cx_role_ids[0],
        assigned_at=_now - timedelta(days=28),
        end_date=None,  # Active assignment
        assigned_by_id=TALENT_MANAGER_ID,
    )
    session.add(assignment)
    await session.flush()
    print("  [DEMO] Assigned Yahia to 'Orange Digital CX Portal' (Full-Stack Software Engineer).")


async def seed_yahia_applications(session: AsyncSession, role_id_map: dict[str, list[int]]) -> None:
    """Create applications from Yahia to various roles (different statuses)."""

    applications = [
        # Applied to ERP Frontend role — PENDING
        {
            "project": "Orange ERP Cloud Migration",
            "role_index": 1,  # Frontend Software Engineer
            "status": ApplicationStatus.PENDING,
            "days_ago": 5,
        },
        # Applied to 5G Backend role — UNDER_REVIEW
        {
            "project": "5G Network Monitoring Platform",
            "role_index": 0,  # Backend Software Engineer
            "status": ApplicationStatus.UNDER_REVIEW,
            "days_ago": 12,
        },
        # Applied to DevOps Platform Tools role — APPROVED
        {
            "project": "Enterprise DevOps Transformation Program",
            "role_index": 2,  # Software Engineer - Platform Tools
            "status": ApplicationStatus.APPROVED,
            "days_ago": 20,
            "reviewed_at": _now - timedelta(days=15),
        },
        # Applied to BSS Frontend role — PENDING
        {
            "project": "BSS Stack Modernization",
            "role_index": 2,  # Frontend Software Engineer
            "status": ApplicationStatus.PENDING,
            "days_ago": 3,
        },
        # Applied to BSS Integration role — REJECTED (skill mismatch)
        {
            "project": "BSS Stack Modernization",
            "role_index": 1,  # Integration Software Engineer
            "status": ApplicationStatus.REJECTED,
            "days_ago": 18,
            "reviewed_at": _now - timedelta(days=14),
            "rejection_reason": "Current proficiency in Service Orchestration & Fulfilment does not meet the minimum threshold for this role. Consider completing relevant training modules first.",
        },
    ]

    for app_data in applications:
        role_ids = role_id_map.get(app_data["project"], [])
        if not role_ids or app_data["role_index"] >= len(role_ids):
            print(f"  [WARN] Role not found for application to '{app_data['project']}', skipping.")
            continue

        application = ProjectApplication(
            project_role_id=role_ids[app_data["role_index"]],
            collaborator_id=COLLAB_YAHIA_ID,
            status=app_data["status"],
            applied_at=_now - timedelta(days=app_data["days_ago"]),
            reviewed_at=app_data.get("reviewed_at"),
            reviewed_by_id=TALENT_MANAGER_ID if app_data.get("reviewed_at") else None,
            rejection_reason=app_data.get("rejection_reason"),
        )
        session.add(application)

    await session.flush()
    print(f"  [DEMO] Seeded {len(applications)} applications for Yahia.")


async def seed_aiml_role_applications(
    session: AsyncSession, role_id_map: dict[str, list[int]]
) -> None:
    """
    Seed 3 applications to the AI/ML Engineer role on Orange Digital CX Portal.
    Provides realistic data for testing the recommendation/ranking system:
      - Amira: BEST match (4/4 required skills, high proficiency)
      - Nour: GOOD match (3/4 required skills, strong ML background)
      - Anas: WEAK match (1/4 required skills, Python only)
    """
    cx_role_ids = role_id_map.get("Orange Digital CX Portal", [])
    if len(cx_role_ids) < 3:
        print("  [WARN] AI/ML Engineer role not found, skipping AI/ML applications.")
        return

    aiml_role_id = cx_role_ids[2]  # 3rd role = AI/ML Engineer

    applications = [
        # Amira: Perfect candidate — has all 4 required skills at high level
        {
            "collaborator_id": COLLAB_AMIRA_ID,
            "status": ApplicationStatus.PENDING,
            "days_ago": 4,
        },
        # Nour: Strong ML background — has NLP, LLMs, Python (3/4 required)
        {
            "collaborator_id": COLLAB_NOUR_ID,
            "status": ApplicationStatus.PENDING,
            "days_ago": 6,
        },
        # Anas: Weak match — only has Python (1/4 required), general SWE profile
        {
            "collaborator_id": COLLAB_ANAS_ID,
            "status": ApplicationStatus.PENDING,
            "days_ago": 2,
        },
    ]

    for app_data in applications:
        application = ProjectApplication(
            project_role_id=aiml_role_id,
            collaborator_id=app_data["collaborator_id"],
            status=app_data["status"],
            applied_at=_now - timedelta(days=app_data["days_ago"]),
        )
        session.add(application)

    await session.flush()
    print(f"  [DEMO] Seeded {len(applications)} applications for AI/ML Engineer role (CX Portal).")


async def seed_training_catalog(
    session: AsyncSession,
    skill_map: dict[str, int],
    category_map: dict[str, int],
) -> None:
    """Seed training catalog items that teach skills Yahia is missing (for recommendations)."""

    trainings = [
        {
            "id": TRAINING_REACT_ADV_ID,
            "title": "Advanced React Patterns & Performance",
            "description": "Deep dive into React 19 patterns: Server Components, Suspense boundaries, concurrent rendering, and advanced state management with Zustand.",
            "url": "https://training.sofrecom.com/react-advanced",
            "training_type": TrainingType.INTERNAL,
            "category": "Frontend Engineering",
            "skills": [
                ("React.js & Next.js", 5),
                ("Web Performance Optimization", 4),
                ("State Management (Redux/Zustand)", 4),
            ],
        },
        {
            "id": TRAINING_K8S_ID,
            "title": "Kubernetes for Developers",
            "description": "Hands-on Kubernetes course: pod design, deployments, services, ingress, ConfigMaps/Secrets, Helm charts, and debugging containerized applications.",
            "url": "https://training.sofrecom.com/k8s-dev",
            "training_type": TrainingType.INTERNAL,
            "category": "Containerization & Orchestration (Docker/Kubernetes)",
            "skills": [
                ("Kubernetes Administration", 3),
                ("Docker & Container Runtime", 4),
                ("Helm Charts & Package Management", 3),
            ],
        },
        {
            "id": TRAINING_ML_BASICS_ID,
            "title": "Machine Learning Fundamentals for Engineers",
            "description": "Introduction to ML for software engineers: supervised learning, model evaluation, scikit-learn, and deploying simple models with FastAPI.",
            "url": "https://training.sofrecom.com/ml-fundamentals",
            "training_type": TrainingType.INTERNAL,
            "category": "Machine Learning & MLOps",
            "skills": [
                ("Supervised & Unsupervised Learning", 2),
                ("Feature Engineering & Selection", 2),
            ],
        },
        {
            "id": TRAINING_5G_ARCH_ID,
            "title": "5G Core Architecture Overview",
            "description": "Orange Group certified course on 5G SA core architecture, network slicing concepts, and service-based architecture (SBA) for telecom engineers.",
            "url": "https://training.sofrecom.com/5g-core",
            "training_type": TrainingType.INTERNAL,
            "category": "5G/4G Core Architecture",
            "skills": [
                ("5G Standalone (SA) Core", 2),
                ("Network Slicing", 2),
            ],
        },
        {
            "id": TRAINING_AGILE_ID,
            "title": "Certified Scrum Developer (CSD)",
            "description": "Scrum Alliance certified training on agile software development practices, sprint ceremonies, estimation techniques, and continuous improvement.",
            "url": "https://www.scrumalliance.org/csd",
            "training_type": TrainingType.EXTERNAL,
            "category": "Scrum & Kanban Frameworks",
            "skills": [
                ("Scrum Events & Ceremonies", 3),
                ("Sprint Planning & Estimation", 3),
                ("Retrospective Facilitation", 2),
            ],
        },
        {
            "id": TRAINING_CLOUD_SEC_ID,
            "title": "AWS Security Specialty Preparation",
            "description": "Comprehensive preparation for AWS Security Specialty certification. IAM deep dive, encryption strategies, network security, and compliance automation.",
            "url": "https://training.sofrecom.com/aws-security",
            "training_type": TrainingType.INTERNAL,
            "category": "Cloud Native Systems (AWS/Azure/GCP)",
            "skills": [
                ("Cloud Security & IAM", 4),
                ("AWS Core Services (EC2/S3/Lambda)", 4),
            ],
        },
        {
            "id": TRAINING_FASTAPI_ID,
            "title": "Production FastAPI: Architecture & Patterns",
            "description": "Advanced FastAPI patterns for production systems: dependency injection, middleware, background tasks, WebSockets, and performance optimization at scale.",
            "url": "https://training.sofrecom.com/fastapi-prod",
            "training_type": TrainingType.INTERNAL,
            "category": "Backend Engineering",
            "skills": [
                ("Python (FastAPI/Django)", 5),
                ("API Design (REST/GraphQL)", 5),
                ("Microservices Architecture", 4),
            ],
        },
        {
            "id": TRAINING_SPARK_ID,
            "title": "Apache Spark for Data Engineering",
            "description": "Hands-on Spark training: RDDs, DataFrames, Spark SQL, streaming with Structured Streaming, and integration with cloud data lakes.",
            "url": "https://training.sofrecom.com/spark",
            "training_type": TrainingType.INTERNAL,
            "category": "Data Engineering & Pipelines",
            "skills": [
                ("Apache Spark & Distributed Computing", 3),
                ("Streaming Pipelines (Kafka Streams/Flink)", 3),
                ("Data Pipeline Testing & Monitoring", 2),
            ],
        },
    ]

    for t_data in trainings:
        cat_id = category_map.get(t_data["category"])
        if cat_id is None:
            print(f"  [WARN] Category '{t_data['category']}' not found, skipping training '{t_data['title']}'.")
            continue

        training = TrainingCatalog(
            id=t_data["id"],
            title=t_data["title"],
            description=t_data["description"],
            url=t_data["url"],
            training_type=t_data["training_type"],
            category_id=cat_id,
            is_published=True,
            created_by_id=TALENT_MANAGER_ID,
            created_at=_now - timedelta(days=90),
        )
        session.add(training)
        await session.flush()

        for skill_name, proficiency in t_data["skills"]:
            skill_id = skill_map.get(skill_name)
            if skill_id is None:
                print(f"  [WARN] Skill '{skill_name}' not found for training '{t_data['title']}'.")
                continue
            tcs = TrainingCatalogSkill(
                training_catalog_id=training.id,
                skill_id=skill_id,
                proficiency_granted=proficiency,
            )
            session.add(tcs)

    await session.flush()
    print(f"  [DEMO] Seeded {len(trainings)} training catalog items.")


async def seed_other_collaborator_skills(session: AsyncSession, skill_map: dict[str, int]) -> None:
    """Give other collaborators realistic skills so the talent pool is diverse."""

    other_skills = {
        COLLAB_ANAS_ID: [
            ("Python (FastAPI/Django)", 4, True),
            ("React.js & Next.js", 3, True),
            ("TypeScript", 3, True),
            ("SQL & Relational Databases (PostgreSQL)", 4, True),
            ("Docker & Container Runtime", 3, False),
            ("API Design (REST/GraphQL)", 4, True),
            ("Version Control (Git/GitFlow)", 4, False),
            ("Node.js (Express/NestJS)", 3, False),
        ],
        COLLAB_SARAH_ID: [
            ("Python (FastAPI/Django)", 5, True),
            ("Java (Spring Boot)", 4, True),
            ("Microservices Architecture", 5, True),
            ("SQL & Relational Databases (PostgreSQL)", 5, True),
            ("Docker & Container Runtime", 4, True),
            ("Kubernetes Administration", 3, True),
            ("API Design (REST/GraphQL)", 5, True),
            ("Message Queues (RabbitMQ/Kafka)", 4, True),
            ("Software Architecture & Design Patterns", 4, True),
        ],
        COLLAB_KARIM_ID: [
            ("Docker & Container Runtime", 5, True),
            ("Kubernetes Administration", 4, True),
            ("GitLab CI/CD", 5, True),
            ("Infrastructure as Code (Terraform/Pulumi)", 4, True),
            ("AWS Core Services (EC2/S3/Lambda)", 4, True),
            ("Linux Systems Administration", 4, True),
            ("Monitoring & Observability (Prometheus/Grafana)", 4, True),
            ("ArgoCD & GitOps", 3, False),
        ],
        COLLAB_NOUR_ID: [
            ("Supervised & Unsupervised Learning", 5, True),
            ("Deep Learning (PyTorch/TensorFlow)", 4, True),
            ("Feature Engineering & Selection", 4, True),
            ("Python (FastAPI/Django)", 4, True),
            ("Natural Language Processing (NLP)", 4, True),
            ("Large Language Models (GPT/Claude/Llama)", 3, True),
            ("MLflow & Experiment Tracking", 3, True),
            ("Data Modeling & Warehousing", 3, False),
            ("SQL & Relational Databases (PostgreSQL)", 3, False),
        ],
        COLLAB_OMAR_ID: [
            ("Software Architecture & Design Patterns", 5, True),
            ("Python (FastAPI/Django)", 5, True),
            ("Java (Spring Boot)", 5, True),
            ("Microservices Architecture", 5, True),
            ("API Design (REST/GraphQL)", 5, True),
            ("SQL & Relational Databases (PostgreSQL)", 4, True),
            ("Docker & Container Runtime", 4, True),
            ("Message Queues (RabbitMQ/Kafka)", 4, True),
            ("Code Review & Quality Assurance", 5, True),
            ("Agile Software Development Lifecycle", 4, True),
        ],
        COLLAB_LINA_ID: [
            ("Product Discovery & Validation", 5, True),
            ("Roadmap Planning & Prioritization", 5, True),
            ("User Research & Persona Development", 4, True),
            ("Scrum Events & Ceremonies", 4, True),
            ("Sprint Planning & Estimation", 4, True),
            ("Stakeholder Management", 4, True),
            ("OKR Frameworks", 3, True),
            ("Agile Transformation Strategy", 3, False),
        ],
        COLLAB_MEHDI_ID: [
            ("Infrastructure as Code (Terraform/Pulumi)", 5, True),
            ("AWS Core Services (EC2/S3/Lambda)", 5, True),
            ("Azure Cloud Services", 4, True),
            ("Kubernetes Administration", 5, True),
            ("Docker & Container Runtime", 5, True),
            ("Cloud Security & IAM", 4, True),
            ("Cost Optimization & FinOps", 4, True),
            ("High Availability & Disaster Recovery", 4, True),
            ("Multi-Cloud Strategy", 3, False),
        ],
        COLLAB_AMIRA_ID: [
            ("Large Language Models (GPT/Claude/Llama)", 5, True),
            ("RAG (Retrieval-Augmented Generation)", 4, True),
            ("Prompt Engineering & Chain-of-Thought", 4, True),
            ("AI Agent Frameworks (LangChain/CrewAI)", 4, True),
            ("Python (FastAPI/Django)", 4, True),
            ("Natural Language Processing (NLP)", 4, True),
            ("Vector Databases (Pinecone/Weaviate/Chroma)", 3, True),
            ("Deep Learning (PyTorch/TensorFlow)", 3, False),
        ],
        COLLAB_YOUSSEF_ID: [
            ("Software Architecture & Design Patterns", 5, True),
            ("Microservices Architecture", 5, True),
            ("Java (Spring Boot)", 5, True),
            ("TMF Open APIs (TM Forum)", 4, True),
            ("Service Orchestration & Fulfilment", 4, True),
            ("API Design (REST/GraphQL)", 5, True),
            ("SQL & Relational Databases (PostgreSQL)", 4, True),
            ("Message Queues (RabbitMQ/Kafka)", 4, True),
            ("Docker & Container Runtime", 3, False),
        ],
    }

    total = 0
    for collab_id, skills in other_skills.items():
        for skill_name, level, verified in skills:
            skill_id = skill_map.get(skill_name)
            if skill_id is None:
                continue
            cs = CollaboratorSkill(
                collaborator_id=collab_id,
                skill_id=skill_id,
                proficiency_level=level,
                origin=SkillOrigin.MANUAL,
                is_verified=verified,
                created_at=_now - timedelta(days=50),
            )
            session.add(cs)
            total += 1

    await session.flush()
    print(f"  [DEMO] Seeded {total} skills across {len(other_skills)} collaborators.")


async def seed_yahia_profile_data(session: AsyncSession) -> None:
    """Seed Yahia's contact info, education, and work experience for profile completion."""

    # Contact Information
    contact = ContactInformation(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_YAHIA_ID,
        phone_number="+216 55 123 456",
        linkedin_url="https://linkedin.com/in/yahia-jouini",
        github_url="https://github.com/yahia-jouini",
        city="Tunis",
        country="Tunisia",
    )
    session.add(contact)

    # Education
    edu = Education(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_YAHIA_ID,
        degree="Engineering Degree in Software Engineering",
        institution="ESPRIT - École Supérieure Privée d'Ingénierie et de Technologies",
        start_date=date(2022, 9, 15),
        end_date=None,
        is_current=True,
        description="Specialization in Web & Mobile Development. Final year project at Sofrecom Tunisia on AI-powered talent mobility platform.",
    )
    session.add(edu)

    # Work Experience
    exp_sofrecom = WorkExperience(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_YAHIA_ID,
        role="Software Engineering Intern (PFE)",
        company="Sofrecom Tunisia (Orange Group)",
        start_date=date(2026, 2, 1),
        end_date=None,
        is_current=True,
        description="Designing and developing Sofclimb — an AI-powered internal talent mobility and career evolution platform. Full-stack development with React/TypeScript frontend and Python/FastAPI backend.",
        company_address="Centre Urbain Nord, Tunis",
        company_website="https://www.sofrecom.com",
    )
    session.add(exp_sofrecom)

    exp_prev = WorkExperience(
        id=uuid.uuid4(),
        collaborator_id=COLLAB_YAHIA_ID,
        role="Full-Stack Developer Intern",
        company="Vermeg",
        start_date=date(2025, 6, 1),
        end_date=date(2025, 8, 31),
        is_current=False,
        description="Summer internship developing React dashboards and Node.js microservices for financial compliance reporting platform.",
        company_address="Les Berges du Lac, Tunis",
        company_website="https://www.vermeg.com",
    )
    session.add(exp_prev)

    await session.flush()
    print("  [DEMO] Seeded Yahia's contact info, education, and work experience.")


async def seed_demo_data(session: AsyncSession) -> None:
    """Main entry point: seeds all demo data for a screenshot-ready overview."""

    print()
    print("─── DEMO DATA SEEDER ───────────────────────────")
    print()

    # Build lookup maps
    skill_map = await _build_skill_map(session)
    category_map = await _build_category_map(session)

    if not skill_map:
        raise RuntimeError("No skills found! Run seed_all.py first.")

    # 0. Yahia's profile data (contact, education, work experience)
    await seed_yahia_profile_data(session)

    # 1. Yahia's skills (mix of verified/unverified, various proficiencies)
    await seed_yahia_skills(session, skill_map)

    # 2. Other collaborators' skills (for talent pool diversity)
    await seed_other_collaborator_skills(session, skill_map)

    # 3. Projects with roles and skill requirements
    role_id_map = await seed_projects_and_roles(session, skill_map)

    # 4. Yahia's current assignment (active project)
    await seed_yahia_assignment(session, role_id_map)

    # 5. Yahia's applications (various statuses)
    await seed_yahia_applications(session, role_id_map)

    # 6. Applications to AI/ML Engineer role (for recommendation testing)
    await seed_aiml_role_applications(session, role_id_map)

    # 7. Training catalog (for training recommendations)
    await seed_training_catalog(session, skill_map, category_map)

    print()
    print("─── DEMO DATA SEEDING COMPLETE ─────────────────")
    print()
