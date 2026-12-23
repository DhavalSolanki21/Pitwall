"""DuckDB connection and schema initialization utilities."""
from pathlib import Path
import duckdb

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
DB_PATH = DATA_DIR / "pitwall.duckdb"
SCHEMA_PATH = ROOT_DIR / "sql" / "schema.sql"


def get_connection(db_path: Path | None = None, read_only: bool = False) -> duckdb.DuckDBPyConnection:
    """Return a DuckDB connection, ensuring the data directory exists."""
    target = db_path or DB_PATH
    if not read_only:
        target.parent.mkdir(parents=True, exist_ok=True)
    return duckdb.connect(str(target), read_only=read_only)


def init_schema(conn: duckdb.DuckDBPyConnection) -> None:
    """Execute sql/schema.sql on the provided DuckDB connection."""
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    conn.execute(schema_sql)
