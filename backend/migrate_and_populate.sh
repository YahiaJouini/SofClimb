#!/bin/bash


docker exec -it sofclimb_backend uv run alembic revision --autogenerate -m"init"
docker exec -it sofclimb_backend uv run alembic upgrade head
docker exec -it sofclimb_backend uv run python -m seeders.seed_all
