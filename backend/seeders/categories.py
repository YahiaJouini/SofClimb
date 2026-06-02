from sqlalchemy.ext.asyncio import AsyncSession

from app.core.utils import slugify

from app.database.models.category import Category


CATEGORY_TREE: dict[str, list[str]] = {
    "Software Development": [
        "Backend Engineering",
        "Frontend Engineering",
        "Mobile Development",
    ],
    "Cloud & Infrastructure": [
        "Cloud Native Systems (AWS/Azure/GCP)",
        "Containerization & Orchestration (Docker/Kubernetes)",
        "CI/CD Automation Pipelines",
    ],
    "Data & Advanced Analytics": [
        "Data Engineering & Pipelines",
        "Machine Learning & MLOps",
        "Generative AI & Agentic Workflows",
    ],
    "Telecom & Networks": [
        "5G/4G Core Architecture",
        "Network Function Virtualization (NFV/SDN)",
        "OSS/BSS Integration Systems",
    ],
    "Agile Governance & Practices": [
        "Scrum & Kanban Frameworks",
        "Product Management",
        "Talent Mobility & Competency Tracking",
    ],
}


async def seed_categories(session: AsyncSession) -> int:
    """Seed the nested category tree. Returns total count of categories created."""

    total = 0

    for parent_name, children in CATEGORY_TREE.items():
        parent = Category(
            name=parent_name,
            slug=slugify(parent_name),
            parent_id=None,
        )
        session.add(parent)
        await session.flush()
        total += 1

        for child_name in children:
            child = Category(
                name=child_name,
                slug=slugify(child_name),
                parent_id=parent.id,
            )
            session.add(child)
            total += 1

        await session.flush()

    print(f"[SEEDER] [2/6] SUCCESS: Populated {total} nested technical domain categories.")
    return total
