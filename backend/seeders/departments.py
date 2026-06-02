from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models.department import Department
from app.database.models.position import Position


DEPARTMENTS_WITH_POSITIONS: dict[str, list[dict[str, str]]] = {
    "Digital & Software Engineering (DSE)": [
        {"title": "Junior Software Engineer", "description": "Entry-level software development with mentorship track."},
        {"title": "Senior Software Engineer", "description": "Designs and implements scalable software systems."},
        {"title": "Tech Lead", "description": "Technical leadership, code reviews, and architecture decisions."},
        {"title": "Solutions Architect", "description": "End-to-end solution design bridging business and technology."},
    ],
    "Cloud & DevOps Architecture (CDA)": [
        {"title": "DevOps Engineer", "description": "CI/CD pipelines, infrastructure automation, and reliability."},
        {"title": "Cloud Infrastructure Architect", "description": "Cloud-native infrastructure design across AWS/Azure/GCP."},
    ],
    "Data & Artificial Intelligence (DAI)": [
        {"title": "Data Scientist", "description": "Statistical modeling, experimentation, and data-driven insights."},
        {"title": "AI Engineer", "description": "Production ML/AI systems design and deployment."},
        {"title": "Data Engineer", "description": "Data pipelines, warehousing, and ETL architecture."},
    ],
    "Agile Delivery & Management (ADM)": [
        {"title": "Scrum Master", "description": "Agile facilitation, impediment removal, and team coaching."},
        {"title": "Product Owner", "description": "Product vision, backlog management, and stakeholder alignment."},
        {"title": "Talent Manager", "description": "Talent mobility strategy, competency tracking, and workforce planning."},
    ],
}


async def seed_departments_and_positions(session: AsyncSession) -> tuple[dict[str, int], dict[str, int]]:
    """Seed departments and positions. Returns (dept_map, pos_map) name→id."""

    dept_map: dict[str, int] = {}
    pos_map: dict[str, int] = {}

    for dept_name, positions in DEPARTMENTS_WITH_POSITIONS.items():
        dept = Department(name=dept_name)
        session.add(dept)
        await session.flush()
        dept_map[dept_name] = dept.id

        for pos_data in positions:
            pos = Position(title=pos_data["title"], description=pos_data["description"])
            session.add(pos)
            await session.flush()
            pos_map[pos_data["title"]] = pos.id

    dept_count = len(dept_map)
    pos_count = len(pos_map)
    print(f"[SEEDER] [1/7] SUCCESS: Created {dept_count} departments and {pos_count} positions.")
    return dept_map, pos_map
