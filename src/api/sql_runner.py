"""Safe read-only SQL validation and execution against DuckDB."""
from __future__ import annotations
import re
import time
from typing import Any

from src.db import get_connection

FORBIDDEN_KEYWORDS = re.compile(
    r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|REPLACE|ATTACH|DETACH|COPY|PRAGMA|EXPORT|IMPORT|CALL)\b",
    re.IGNORECASE,
)


def validate_readonly_sql(sql_text: str) -> str:
    """Validate that sql_text is a single read-only SELECT or WITH query."""
    cleaned = sql_text.strip()
    if not cleaned:
        raise ValueError("SQL query cannot be empty.")

    # Strip trailing semicolon for single-statement check
    body = cleaned.rstrip(";").strip()
    if ";" in body:
        raise ValueError("Only a single SQL statement is permitted.")

    # Strip leading SQL line comments before checking start keyword
    lines = [ln for ln in body.splitlines() if not ln.strip().startswith("--")]
    no_comments = "\n".join(lines).strip()
    if not re.match(r"^(SELECT|WITH)\b", no_comments, re.IGNORECASE):
        raise ValueError("Only read-only SELECT or WITH queries are permitted.")

    if FORBIDDEN_KEYWORDS.search(no_comments):
        raise ValueError("Mutating or DDL SQL keywords are not permitted in read-only mode.")

    return body


def execute_readonly_sql(sql_text: str, session_id: str) -> dict[str, Any]:
    """Execute a validated read-only SQL query and return formatted columns/rows."""
    validated = validate_readonly_sql(sql_text)
    # Safely substitute :session_id parameter literal
    safe_sid = session_id.replace("'", "''")
    bound_sql = validated.replace(":session_id", f"'{safe_sid}'")

    t0 = time.perf_counter()
    conn = get_connection(read_only=True)
    try:
        rel = conn.execute(bound_sql)
        columns = [desc[0] for desc in rel.description]
        raw_rows = rel.fetchmany(200)
    finally:
        conn.close()
    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

    rows = []
    for r in raw_rows:
        row_dict = {}
        for col, val in zip(columns, r):
            if hasattr(val, "item"):
                val = val.item()
            row_dict[col] = val
        rows.append(row_dict)

    return {
        "columns": columns,
        "rows": rows,
        "row_count": len(rows),
        "elapsed_ms": elapsed_ms,
    }
