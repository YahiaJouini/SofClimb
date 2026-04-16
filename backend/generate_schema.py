import os
import sys
import inspect
from enum import Enum
from sqlalchemy import Enum as SAEnum

# 1. Dynamic Path Resolution (No hardcoded strings)
current_file = os.path.abspath(__file__)
backend_dir = os.path.dirname(current_file)
project_root = os.path.dirname(backend_dir)

# Ensure backend is in path so 'app' is a valid top-level module
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

try:
    from app.database.database import Base

    # Trigger model registration
    import app.database.models
    from app.database.models import enum as project_enums
except ImportError as e:
    print(f"CRITICAL: Import failure. {e}")
    sys.exit(1)


def get_column_type(column):
    """Detects type and links to specific Enum classes if present."""
    ctype = column.type
    # Check for SQLAlchemy Enum linked to a Python Enum class
    if isinstance(ctype, SAEnum) and ctype.enum_class:
        return f"Enum({ctype.enum_class.__name__})"
    # Check for native string-based Enums
    if "ENUM" in str(ctype).upper() and hasattr(ctype, "name"):
        return f"Enum({ctype.name})"
    return str(ctype)


def generate():
    output_path = os.path.join(project_root, "SCHEMA.md")

    with open(output_path, "w") as f:
        f.write("# Sofclimb Database Schema\n\n")
        f.write(
            "> **System Note:** This is the canonical source of truth for the database architecture.\n\n"
        )

        # 1. Table Definitions
        tables = sorted(Base.metadata.tables.keys())
        if not tables:
            f.write("## Error: No tables detected. Check model imports.\n")

        for table_name in tables:
            table = Base.metadata.tables[table_name]
            f.write(f"## {table_name}\n")
            f.write("| Column | Type | Nullable | PK | FK |\n")
            f.write("| --- | --- | --- | --- | --- |\n")

            for col in table.columns:
                type_str = get_column_type(col)
                fks = ", ".join([str(fk.target_fullname) for fk in col.foreign_keys])
                f.write(
                    f"| {col.name} | {type_str} | {col.nullable} | {col.primary_key} | {fks} |\n"
                )
            f.write("\n")

        # 2. Canonical Enums
        f.write("---\n\n# Canonical Enums\n")
        f.write(
            "Reference these values for all status-based logic and frontend selects.\n\n"
        )

        for name, obj in inspect.getmembers(project_enums):
            if inspect.isclass(obj) and issubclass(obj, Enum) and obj is not Enum:
                f.write(f"### {name}\n")
                f.write(", ".join([f"`{m.value}`" for m in obj]) + "\n\n")

    print(f"DONE: Schema manifest written to {output_path}")


if __name__ == "__main__":
    generate()
