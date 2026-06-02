from sqlalchemy.ext.asyncio import AsyncSession

from app.core.utils import slugify
from app.database.models.skill import Skill
from seeders.constants import TALENT_MANAGER_ID


# Skills mapped to their parent category name.
# Each skill will be created_by the Talent Manager (manual creation).
SKILLS_BY_CATEGORY: dict[str, list[str]] = {
    # ── Software Development (Parent) ────────────────────────────────────
    "Software Development": [
        "Software Architecture & Design Patterns",
        "Code Review & Quality Assurance",
        "API Design (REST/GraphQL)",
        "Version Control (Git/GitFlow)",
        "Test-Driven Development (TDD)",
        "Agile Software Development Lifecycle",
    ],
    # ── Backend Engineering ───────────────────────────────────────────────
    "Backend Engineering": [
        "Python (FastAPI/Django)",
        "Java (Spring Boot)",
        "Node.js (Express/NestJS)",
        "SQL & Relational Databases (PostgreSQL)",
        "ORM Frameworks (SQLAlchemy/Prisma)",
        "Message Queues (RabbitMQ/Kafka)",
        "Microservices Architecture",
    ],
    # ── Frontend Engineering ──────────────────────────────────────────────
    "Frontend Engineering": [
        "React.js & Next.js",
        "TypeScript",
        "HTML5/CSS3 & Responsive Design",
        "State Management (Redux/Zustand)",
        "Component Libraries (Shadcn/MUI)",
        "Web Performance Optimization",
        "Accessibility (WCAG Compliance)",
    ],
    # ── Mobile Development ────────────────────────────────────────────────
    "Mobile Development": [
        "React Native",
        "Flutter & Dart",
        "iOS Development (Swift)",
        "Android Development (Kotlin)",
        "Mobile CI/CD & App Distribution",
        "Cross-Platform Architecture",
    ],
    # ── Cloud & Infrastructure (Parent) ──────────────────────────────────
    "Cloud & Infrastructure": [
        "Infrastructure as Code (Terraform/Pulumi)",
        "Linux Systems Administration",
        "Networking & Security Fundamentals",
        "Cost Optimization & FinOps",
        "High Availability & Disaster Recovery",
        "Monitoring & Observability (Prometheus/Grafana)",
    ],
    # ── Cloud Native Systems (AWS/Azure/GCP) ─────────────────────────────
    "Cloud Native Systems (AWS/Azure/GCP)": [
        "AWS Core Services (EC2/S3/Lambda)",
        "Azure Cloud Services",
        "Google Cloud Platform (GCP)",
        "Serverless Architecture",
        "Cloud Security & IAM",
        "Multi-Cloud Strategy",
        "Cloud Migration Planning",
    ],
    # ── Containerization & Orchestration (Docker/Kubernetes) ─────────────
    "Containerization & Orchestration (Docker/Kubernetes)": [
        "Docker & Container Runtime",
        "Kubernetes Administration",
        "Helm Charts & Package Management",
        "Service Mesh (Istio/Linkerd)",
        "Container Security & Scanning",
        "Cluster Autoscaling & Resource Management",
    ],
    # ── CI/CD Automation Pipelines ───────────────────────────────────────
    "CI/CD Automation Pipelines": [
        "GitLab CI/CD",
        "GitHub Actions",
        "Jenkins Pipeline Design",
        "ArgoCD & GitOps",
        "Automated Testing in Pipelines",
        "Release Management & Versioning",
    ],
    # ── Data & Advanced Analytics (Parent) ───────────────────────────────
    "Data & Advanced Analytics": [
        "Data Modeling & Warehousing",
        "SQL Analytics & Query Optimization",
        "Data Governance & Quality",
        "Business Intelligence (Power BI/Tableau)",
        "Statistical Analysis & Hypothesis Testing",
        "ETL/ELT Design Principles",
    ],
    # ── Data Engineering & Pipelines ─────────────────────────────────────
    "Data Engineering & Pipelines": [
        "Apache Spark & Distributed Computing",
        "Apache Airflow Orchestration",
        "Streaming Pipelines (Kafka Streams/Flink)",
        "Data Lake Architecture (Delta Lake/Iceberg)",
        "dbt (Data Build Tool)",
        "Cloud Data Platforms (BigQuery/Redshift/Snowflake)",
        "Data Pipeline Testing & Monitoring",
    ],
    # ── Machine Learning & MLOps ─────────────────────────────────────────
    "Machine Learning & MLOps": [
        "Supervised & Unsupervised Learning",
        "Deep Learning (PyTorch/TensorFlow)",
        "MLflow & Experiment Tracking",
        "Model Deployment & Serving (BentoML/TorchServe)",
        "Feature Engineering & Selection",
        "ML Pipeline Automation (Kubeflow)",
        "Computer Vision (OpenCV/YOLO)",
        "Natural Language Processing (NLP)",
    ],
    # ── Generative AI & Agentic Workflows ────────────────────────────────
    "Generative AI & Agentic Workflows": [
        "Large Language Models (GPT/Claude/Llama)",
        "Prompt Engineering & Chain-of-Thought",
        "RAG (Retrieval-Augmented Generation)",
        "AI Agent Frameworks (LangChain/CrewAI)",
        "Vector Databases (Pinecone/Weaviate/Chroma)",
        "Fine-Tuning & RLHF",
        "Responsible AI & Guardrails",
    ],
    # ── Telecom & Networks (Parent) ──────────────────────────────────────
    "Telecom & Networks": [
        "Telecom Standards & Protocols (3GPP)",
        "Network Architecture & Design",
        "IP/MPLS Networking",
        "Network Security & Firewalling",
        "QoS & Traffic Engineering",
        "Telecom Billing & Rating Systems",
    ],
    # ── 5G/4G Core Architecture ──────────────────────────────────────────
    "5G/4G Core Architecture": [
        "5G Standalone (SA) Core",
        "4G EPC (Evolved Packet Core)",
        "Network Slicing",
        "IMS & VoLTE",
        "Mobile Edge Computing (MEC)",
        "5G NR Radio Access",
    ],
    # ── Network Function Virtualization (NFV/SDN) ────────────────────────
    "Network Function Virtualization (NFV/SDN)": [
        "ETSI NFV MANO Framework",
        "SDN Controllers (ONOS/OpenDaylight)",
        "VNF Lifecycle Management",
        "Virtual Network Functions Design",
        "Service Function Chaining",
        "OpenStack for Telecom (StarlingX)",
    ],
    # ── OSS/BSS Integration Systems ─────────────────────────────────────
    "OSS/BSS Integration Systems": [
        "TMF Open APIs (TM Forum)",
        "Service Orchestration & Fulfilment",
        "Fault & Performance Management",
        "CRM & Customer Management Platforms",
        "Revenue Assurance & Fraud Detection",
        "Inventory & Resource Management",
    ],
    # ── Agile Governance & Practices (Parent) ────────────────────────────
    "Agile Governance & Practices": [
        "Agile Transformation Strategy",
        "Team Facilitation & Coaching",
        "Stakeholder Management",
        "Continuous Improvement (Kaizen)",
        "Agile Metrics & KPIs (Velocity/CFD)",
        "Remote & Distributed Team Management",
    ],
    # ── Scrum & Kanban Frameworks ────────────────────────────────────────
    "Scrum & Kanban Frameworks": [
        "Scrum Events & Ceremonies",
        "Sprint Planning & Estimation",
        "Kanban Board Design & WIP Limits",
        "Scaled Agile (SAFe/LeSS)",
        "Retrospective Facilitation",
        "User Story Mapping",
    ],
    # ── Product Management ───────────────────────────────────────────────
    "Product Management": [
        "Product Discovery & Validation",
        "Roadmap Planning & Prioritization",
        "OKR Frameworks",
        "User Research & Persona Development",
        "A/B Testing & Feature Flagging",
        "Go-to-Market Strategy",
    ],
    # ── Talent Mobility & Competency Tracking ────────────────────────────
    "Talent Mobility & Competency Tracking": [
        "Skills Gap Analysis",
        "Competency Framework Design",
        "Internal Mobility Programs",
        "Career Path Planning",
        "Workforce Analytics & Reporting",
        "Succession Planning",
    ],
}


async def seed_skills(session: AsyncSession) -> int:
    """Seed skills under each category, created by the Talent Manager."""
    from app.database.models.category import Category
    from sqlalchemy import select

    # Build a name→id map for categories
    result = await session.execute(select(Category.id, Category.name))
    cat_map: dict[str, int] = {row.name: row.id for row in result.all()}

    total = 0
    for cat_name, skill_names in SKILLS_BY_CATEGORY.items():
        cat_id = cat_map.get(cat_name)
        if cat_id is None:
            print(f"  [WARN] Category '{cat_name}' not found, skipping its skills.")
            continue

        for skill_name in skill_names:
            skill = Skill(
                name=skill_name,
                slug=slugify(skill_name),
                category_id=cat_id,
                created_by_id=TALENT_MANAGER_ID,
            )
            session.add(skill)
            total += 1

    await session.flush()
    return total
