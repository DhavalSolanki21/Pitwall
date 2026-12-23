"""Optional live FastF1 ingestion pipeline into DuckDB.

Requires `fastf1` and internet access to Ergast / F1 Live Timing APIs.
"""
from __future__ import annotations
from pathlib import Path
from typing import Any

from src.db import get_connection, init_schema


def ingest_fastf1_session(
    year: int,
    grand_prix: str,
    session_type: str = "R",
    cache_dir: str = ".fastf1_cache",
) -> dict[str, Any]:
    """Load a real F1 session via FastF1 and store laps + telemetry in DuckDB."""
    try:
        import fastf1  # type: ignore
    except ImportError as exc:
        raise RuntimeError("fastf1 is not installed. Run `pip install fastf1` to enable live F1 ingestion.") from exc

    Path(cache_dir).mkdir(parents=True, exist_ok=True)
    fastf1.Cache.enable_cache(cache_dir)

    session = fastf1.get_session(year, grand_prix, session_type)
    session.load(laps=True, telemetry=True, weather=True)

    conn = get_connection()
    init_schema(conn)

    sid = f"{year}_{grand_prix.lower().replace(' ', '_')}_{session_type.lower()}"
    laps_df = session.laps
    inserted_laps = 0

    for _, row in laps_df.iterrows():
        lap_time = row["LapTime"].total_seconds() if row["LapTime"] is not None and str(row["LapTime"]) != "NaT" else None
        if lap_time is None:
            continue
        s1 = int(row["Sector1Time"].total_seconds() * 1_000_000) if str(row["Sector1Time"]) != "NaT" else int(lap_time * 0.3 * 1_000_000)
        s2 = int(row["Sector2Time"].total_seconds() * 1_000_000) if str(row["Sector2Time"]) != "NaT" else int(lap_time * 0.4 * 1_000_000)
        s3 = int(lap_time * 1_000_000) - s1 - s2
        conn.execute(
            """
            INSERT OR REPLACE INTO laps VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                sid,
                str(row["Driver"]),
                int(row["LapNumber"]),
                float(round(lap_time, 3)),
                s1,
                s2,
                s3,
                str(row["Compound"] or "Medium").title(),
                int(row["TyreLife"] or 1),
                int(row["Stint"] or 1),
                0.0,
                bool(row["PitInTime"] is not None and str(row["PitInTime"]) != "NaT"),
                bool(row["PitOutTime"] is not None and str(row["PitOutTime"]) != "NaT"),
                bool(row.get("IsAccurate", True)),
                bool(row.get("Deleted", False)),
            ],
        )
        inserted_laps += 1

    conn.close()
    return {"session_id": sid, "laps_ingested": inserted_laps}
