# Database Seeding Guide

## Prerequisite: Run migrations first

Run this command before seeding:

```bash
alembic upgrade head
```

Why this is mandatory:
- The seed script inserts rows into the `skills` table.
- That table and its constraints are created/updated by Alembic migrations.
- If your schema is behind, seeding can fail with missing table/column/type errors.

## Run the seed script

From the backend root directory, run:

```bash
python seed.py
```

If you prefer the project virtual environment explicitly:

```bash
./.venv/bin/python seed.py
```

## Idempotency behavior

The script is safe to run multiple times.
- It first reads existing skill names from the database.
- It inserts only missing skills.
- Existing skills are skipped, preventing duplicate inserts and unique constraint errors.
