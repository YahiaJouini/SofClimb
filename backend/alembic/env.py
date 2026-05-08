import asyncio
from logging.config import fileConfig
import sqlalchemy as sa

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

from alembic import context

from app.core.config import settings
from app.database.database import Base

import app.database.models  # noqa

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)


if settings.SQLALCHEMY_DATABASE_URI:
    config.set_main_option("sqlalchemy.url", settings.SQLALCHEMY_DATABASE_URI)


target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()



def do_run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)

    # Enable pg_trgm extension before running migrations
    connection.execute(sa.text("CREATE EXTENSION IF NOT EXISTS pg_trgm;"))

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
