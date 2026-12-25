"""Database connection and schema initialization (DuckDB local or PostgreSQL via DATABASE_URL)."""
from __future__ import annotations
import os
from pathlib import Path
from typing import Any

import duckdb

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
DB_PATH = DATA_DIR / "pitwall.duckdb"
SCHEMA_PATH = ROOT_DIR / "sql" / "schema.sql"


def is_postgres_configured() -> bool:
    """Return True when DATABASE_URL points to a PostgreSQL instance."""
    url = os.getenv("DATABASE_URL", "")
    return url.startswith("postgres://") or url.startswith("postgresql://")


def get_connection(db_path: Path | None = None, read_only: bool = False) -> Any:
    """Return a DuckDB connection (default) or psycopg PostgreSQL connection if DATABASE_URL is set."""
    if is_postgres_configured() and db_path is None:
        import psycopg  # type: ignore
        return psycopg.connect(os.environ["DATABASE_URL"])

    target = db_path or DB_PATH
    if not read_only:
        target.parent.mkdir(parents=True, exist_ok=True)
    return duckdb.connect(str(target), read_only=read_only)


def init_schema(conn: Any) -> None:
    """Execute sql/schema.sql on the provided database connection."""
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    conn.execute(schema_sql)
