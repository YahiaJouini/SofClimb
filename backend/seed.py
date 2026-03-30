import asyncio
import logging

from sqlalchemy import select

from app.database.database import SessionLocal
from app.database.models.skill import Skill
from app.database.models.enum import SkillCategory

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SKILLS_TO_SEED = [
    # --- LANGUAGES ---
    {"name": "French", "category": SkillCategory.LANGUAGE},
    {"name": "English", "category": SkillCategory.LANGUAGE},
    {"name": "Arabic", "category": SkillCategory.LANGUAGE},
    {"name": "Spanish", "category": SkillCategory.LANGUAGE},

    # --- TELECOM & NETWORKS (TECHNICAL) ---
    {"name": "5G Core Networks", "category": SkillCategory.TECHNICAL},
    {"name": "4G/LTE", "category": SkillCategory.TECHNICAL},
    {"name": "Radio Access Network (RAN)", "category": SkillCategory.TECHNICAL},
    {"name": "FTTH / Fiber Optics", "category": SkillCategory.TECHNICAL},
    {"name": "GPON / XGS-PON", "category": SkillCategory.TECHNICAL},
    {"name": "OSS/BSS Architecture", "category": SkillCategory.TECHNICAL},
    {"name": "TM Forum Open APIs", "category": SkillCategory.TECHNICAL},
    {"name": "SDN / NFV", "category": SkillCategory.TECHNICAL},
    {"name": "IP Routing (BGP, OSPF)", "category": SkillCategory.TECHNICAL},
    {"name": "VoIP / SIP", "category": SkillCategory.TECHNICAL},
    {"name": "Telco Cloud", "category": SkillCategory.TECHNICAL},

    # --- SOFTWARE DEVELOPMENT & ARCHITECTURE (TECHNICAL) ---
    {"name": "Python", "category": SkillCategory.TECHNICAL},
    {"name": "FastAPI", "category": SkillCategory.TECHNICAL},
    {"name": "Java", "category": SkillCategory.TECHNICAL},
    {"name": "Spring Boot", "category": SkillCategory.TECHNICAL},
    {"name": "Go (Golang)", "category": SkillCategory.TECHNICAL},
    {"name": "C++", "category": SkillCategory.TECHNICAL},
    {"name": "JavaScript / TypeScript", "category": SkillCategory.TECHNICAL},
    {"name": "React", "category": SkillCategory.TECHNICAL},
    {"name": "Next.js", "category": SkillCategory.TECHNICAL},
    {"name": "Angular", "category": SkillCategory.TECHNICAL},
    {"name": "Microservices Architecture", "category": SkillCategory.TECHNICAL},
    {"name": "Event-Driven Architecture (Kafka)", "category": SkillCategory.TECHNICAL},
    {"name": "GraphQL", "category": SkillCategory.TECHNICAL},
    {"name": "RESTful APIs", "category": SkillCategory.TECHNICAL},

    # --- DATA, AI & DATABASES (TECHNICAL) ---
    {"name": "PostgreSQL", "category": SkillCategory.TECHNICAL},
    {"name": "MongoDB", "category": SkillCategory.TECHNICAL},
    {"name": "Redis", "category": SkillCategory.TECHNICAL},
    {"name": "Elasticsearch", "category": SkillCategory.TECHNICAL},
    {"name": "Data Engineering", "category": SkillCategory.TECHNICAL},
    {"name": "Machine Learning", "category": SkillCategory.TECHNICAL},
    {"name": "Generative AI / LLMs", "category": SkillCategory.TECHNICAL},
    {"name": "NLP (Natural Language Processing)", "category": SkillCategory.TECHNICAL},
    {"name": "PowerBI / Data Visualization", "category": SkillCategory.TECHNICAL},

    # --- DEVOPS, CLOUD & SEC (TECHNICAL) ---
    {"name": "Docker", "category": SkillCategory.TECHNICAL},
    {"name": "Kubernetes", "category": SkillCategory.TECHNICAL},
    {"name": "GitLab CI/CD", "category": SkillCategory.TECHNICAL},
    {"name": "Terraform", "category": SkillCategory.TECHNICAL},
    {"name": "Ansible", "category": SkillCategory.TECHNICAL},
    {"name": "AWS", "category": SkillCategory.TECHNICAL},
    {"name": "Microsoft Azure", "category": SkillCategory.TECHNICAL},
    {"name": "Google Cloud Platform (GCP)", "category": SkillCategory.TECHNICAL},
    {"name": "Linux / Arch Linux Administration", "category": SkillCategory.TECHNICAL},
    {"name": "Cybersecurity Fundamentals", "category": SkillCategory.TECHNICAL},
    {"name": "Identity & Access Management (IAM)", "category": SkillCategory.TECHNICAL},

    # --- MANAGEMENT & METHODOLOGIES (MANAGEMENT) ---
    {"name": "Agile / Scrum", "category": SkillCategory.MANAGEMENT},
    {"name": "SAFe (Scaled Agile Framework)", "category": SkillCategory.MANAGEMENT},
    {"name": "ITIL v4", "category": SkillCategory.MANAGEMENT},
    {"name": "Project Management (PMP/PRINCE2)", "category": SkillCategory.MANAGEMENT},
    {"name": "Product Ownership", "category": SkillCategory.MANAGEMENT},
    {"name": "Change Management", "category": SkillCategory.MANAGEMENT},
    {"name": "Vendor Management", "category": SkillCategory.MANAGEMENT},
    {"name": "Budgeting & FinOps", "category": SkillCategory.MANAGEMENT},
    {"name": "Business Analysis", "category": SkillCategory.MANAGEMENT},

    # --- SOFT SKILLS (SOFT) ---
    {"name": "Problem Solving", "category": SkillCategory.SOFT},
    {"name": "Client Communication", "category": SkillCategory.SOFT},
    {"name": "Team Leadership", "category": SkillCategory.SOFT},
    {"name": "Negotiation", "category": SkillCategory.SOFT},
    {"name": "Adaptability", "category": SkillCategory.SOFT},
    {"name": "Conflict Resolution", "category": SkillCategory.SOFT},
    {"name": "Strategic Thinking", "category": SkillCategory.SOFT},

    # --- ORANGE CYBERDEFENSE (TECHNICAL) ---
    {"name": "Penetration Testing", "category": SkillCategory.TECHNICAL},
    {"name": "SOC Analysis", "category": SkillCategory.TECHNICAL},
    {"name": "ISO 27001 Implementation", "category": SkillCategory.TECHNICAL},
    {"name": "SIEM Engineering", "category": SkillCategory.TECHNICAL},
    {"name": "Threat Intelligence", "category": SkillCategory.TECHNICAL},
    {"name": "Incident Response", "category": SkillCategory.TECHNICAL},
    {"name": "Vulnerability Management", "category": SkillCategory.TECHNICAL},

    # --- ORANGE BUSINESS SERVICES B2B (TECHNICAL/MANAGEMENT) ---
    {"name": "Cloud Migration", "category": SkillCategory.TECHNICAL},
    {"name": "Enterprise Architecture", "category": SkillCategory.MANAGEMENT},
    {"name": "SD-WAN", "category": SkillCategory.TECHNICAL},
    {"name": "Managed WAN Services", "category": SkillCategory.TECHNICAL},
    {"name": "Managed LAN Services", "category": SkillCategory.TECHNICAL},
    {"name": "UCaaS/CCaaS Integration", "category": SkillCategory.TECHNICAL},
    {"name": "Service Delivery Management", "category": SkillCategory.MANAGEMENT},

    # --- ORANGE INNOVATION (TECHNICAL) ---
    {"name": "6G Research", "category": SkillCategory.TECHNICAL},
    {"name": "IoT (Internet of Things)", "category": SkillCategory.TECHNICAL},
    {"name": "Edge Computing", "category": SkillCategory.TECHNICAL},
    {"name": "Digital Twins", "category": SkillCategory.TECHNICAL},
    {"name": "Private 5G Networks", "category": SkillCategory.TECHNICAL},
    {"name": "Open RAN", "category": SkillCategory.TECHNICAL},
    {"name": "AI at the Edge", "category": SkillCategory.TECHNICAL},
    {"name": "MEC (Multi-access Edge Computing)", "category": SkillCategory.TECHNICAL},
]

async def seed_database():
    """Seeds the database with master skills idempotently."""
    logger.info("Starting database seed process...")

    async with SessionLocal() as session:
        # 1. Fetch existing skills to avoid duplicates/UniqueConstraint errors
        result = await session.execute(select(Skill.name))
        existing_skills = set(result.scalars().all())

        # Avoid duplicates if the list itself contains repeated names.
        unique_seed_items = {item["name"]: item for item in SKILLS_TO_SEED}

        # 2. Filter out skills that are already in the DB
        new_skills = [
            Skill(name=item["name"], category=item["category"])
            for item in unique_seed_items.values()
            if item["name"] not in existing_skills
        ]

        # 3. Insert if there are new ones
        if new_skills:
            session.add_all(new_skills)
            await session.commit()
            logger.info(f"Successfully seeded {len(new_skills)} new skills into the catalog.")
        else:
            logger.info("Database is already up to date. No new skills added.")

if __name__ == "__main__":
    # Windows/Linux safe asyncio execution
    asyncio.run(seed_database())