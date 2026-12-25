"""Dual-backend database connection (DuckDB default, PostgreSQL via DATABASE_URL)."""
from __future__ import annotations
import os
from pathlib import Path
from typing import Any

import duckdb
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
DB_PATH = DATA_DIR / "pitwall.duckdb"
SCHEMA_PATH = ROOT_DIR / "sql" / "schema.sql"


class PostgresResultProxy:
    """Thin wrapper around psycopg cursor matching DuckDB relation methods used in app."""

    def __init__(self, cursor: Any):
        self._cur = cursor
        self.description = cursor.description

    def fetchone(self) -> Any:
        return self._cur.fetchone()

    def fetchall(self) -> list[Any]:
        return self._cur.fetchall()

    def fetchmany(self, size: int) -> list[Any]:
        return self._cur.fetchmany(size)

    def fetchdf(self) -> pd.DataFrame:
        cols = [d[0] for d in (self._cur.description or [])]
        rows = self._cur.fetchall()
        return pd.DataFrame(rows, columns=cols)


class PostgresConnectionWrapper:
    """Adapter exposing DuckDB-compatible .execute / .executemany / .close over psycopg."""

    def __init__(self, dsn: str):
        import psycopg  # type: ignore

        self._conn = psycopg.connect(dsn, autocommit=True)
        self.backend = "PostgreSQL"

    @staticmethod
    def _adapt_sql(sql: str) -> str:
        # Convert DuckDB/SQLite '?' placeholders to psycopg '%s'
        return sql.replace("?", "%s")

    def execute(self, sql: str, params: list[Any] | tuple[Any, ...] | None = None) -> PostgresResultProxy:
        cur = self._conn.cursor()
        cur.execute(self._adapt_sql(sql), params)
        return PostgresResultProxy(cur)

    def executemany(self, sql: str, seq_of_params: list[tuple[Any, ...]]) -> None:
        cur = self._conn.cursor()
        cur.executemany(self._adapt_sql(sql), seq_of_params)

    def close(self) -> None:
        self._conn.close()


def get_backend_name() -> str:
    return "PostgreSQL" if os.getenv("DATABASE_URL") else "DuckDB"


def get_connection(db_path: Path | None = None, read_only: bool = False) -> Any:
    """Return a PostgreSQL connection if DATABASE_URL is set, otherwise DuckDB."""
    dsn = os.getenv("DATABASE_URL")
    if dsn:
        return PostgresConnectionWrapper(dsn)

    target = db_path or DB_PATH
    if not read_only:
        target.parent.mkdir(parents=True, exist_ok=True)
    return duckdb.connect(str(target), read_only=read_only)


def init_schema(conn: Any) -> None:
    """Execute sql/schema.sql on the provided DuckDB or PostgreSQL connection."""
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    if isinstance(conn, PostgresConnectionWrapper):
        for stmt in [s.strip() for s in schema_sql.split(";") if s.strip()]:
            conn.execute(stmt)
    else:
        conn.execute(schema_sql)
