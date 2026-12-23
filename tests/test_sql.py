"""Tests for the curated SQL strategy library and read-only SQL runner."""
import pytest

from sql.queries import STRATEGY_QUERIES
from src.api.sql_runner import execute_readonly_sql, validate_readonly_sql


@pytest.mark.parametrize("query_item", STRATEGY_QUERIES, ids=lambda q: q["id"])
def test_curated_strategy_queries_execute(query_item):
    res = execute_readonly_sql(query_item["sql"], session_id="2024_british_race")
    assert res["row_count"] > 0, f"Query {query_item['id']} returned 0 rows"
    assert len(res["columns"]) >= 3


@pytest.mark.parametrize(
    "bad_sql",
    [
        "DROP TABLE laps;",
        "DELETE FROM laps WHERE lap_number = 1;",
        "INSERT INTO circuits VALUES ('x','x','x','x',1,1,1,1,1,'[]');",
        "SELECT 1; DROP TABLE laps;",
        "PRAGMA table_info('laps');",
    ],
)
def test_readonly_sql_blocks_mutations(bad_sql):
    with pytest.raises(ValueError):
        validate_readonly_sql(bad_sql)
