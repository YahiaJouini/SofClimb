import asyncio
import os
import sys

# ── sys.path setup MUST be before any app.* imports ──────────────────
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)

if project_root not in sys.path:
    sys.path.insert(0, project_root)

from seeders.category_skill import seed_database as seed_skills
from seeders.users import seed_users
from seeders.projects import seed_projects

async def seed_all() -> None:
    print("===========================================")
    print("      SOFCLIMB MASTER SEEDER SCRIPT")
    print("===========================================")
    
    print("\n[1/3] Seeding Categories and Skills...")
    await seed_skills()
    
    print("\n[2/3] Seeding Users and Profiles...")
    await seed_users()
    
    print("\n[3/3] Seeding Projects, Roles, and Applications...")
    await seed_projects()
    
    print("\n===========================================")
    print("      ALL SEEDERS COMPLETED SUCCESSFULLY")
    print("===========================================")

if __name__ == "__main__":
    asyncio.run(seed_all())
