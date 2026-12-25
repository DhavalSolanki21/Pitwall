"""Full FastF1 ingestion pipeline into DuckDB/PostgreSQL.

Ingests:
  - session_drivers (from session.results)
  - laps (cleaned sector microseconds, compound, tyre_age, pit flags)
  - telemetry_samples (distance-aligned car_data: Speed, Throttle, Brake, nGear, DRS)
  - race_control_events (from session.race_control_messages)
  - micro_sectors (25-bin GPS distance dominance between top 2 drivers)

Usage:
  python -m src.ingest.fastf1_loader 2024 "Italian Grand Prix" R
"""
from __future__ import annotations
import argparse
from pathlib import Path
from typing import Any

import numpy as np

from src.db import get_connection, init_schema


def ingest_fastf1_session(
    year: int,
    grand_prix: str,
    session_type: str = "R",
    cache_dir: str = ".fastf1_cache",
    n_micro_sectors: int = 25,
) -> dict[str, Any]:
    """Load a real F1 session via FastF1 and store laps, telemetry, drivers, RC & micro-sectors."""
    try:
        import fastf1  # type: ignore
    except ImportError as exc:
        raise RuntimeError("fastf1 is not installed. Run `pip install fastf1` to enable live F1 ingestion.") from exc

    Path(cache_dir).mkdir(parents=True, exist_ok=True)
    fastf1.Cache.enable_cache(cache_dir)

    session = fastf1.get_session(year, grand_prix, session_type)
    session.load(laps=True, telemetry=True, weather=True, messages=True)

    conn = get_connection()
    init_schema(conn)

    sid = f"{year}_{grand_prix.lower().replace(' ', '_')}_{session_type.lower()}"
    laps_df = session.laps

    # 1. Ingest session_drivers
    drivers_ingested = 0
    if hasattr(session, "results") and session.results is not None:
        for _, res in session.results.iterrows():
            dcode = str(res.get("Abbreviation", ""))
            if not dcode:
                continue
            color = f"#{res.get('TeamColor', '3671c6') or '3671c6'}"
            pos = int(res.get("Position") or 20)
            gap = float(res["Time"].total_seconds()) if str(res.get("Time")) != "NaT" and pos > 1 else 0.0
            conn.execute(
                "INSERT OR REPLACE INTO session_drivers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    sid,
                    dcode,
                    str(res.get("FullName", dcode)),
                    str(res.get("TeamName", "Unknown")),
                    color,
                    pos,
                    round(gap, 3),
                    str(res.get("Status", "Finished")),
                    0.0,
                    1,
                ],
            )
            drivers_ingested += 1

    # 2. Ingest cleaned laps
    inserted_laps = 0
    for _, row in laps_df.iterrows():
        lap_time = row["LapTime"].total_seconds() if row["LapTime"] is not None and str(row["LapTime"]) != "NaT" else None
        if lap_time is None:
            continue
        s1 = int(row["Sector1Time"].total_seconds() * 1_000_000) if str(row["Sector1Time"]) != "NaT" else int(lap_time * 0.3 * 1_000_000)
        s2 = int(row["Sector2Time"].total_seconds() * 1_000_000) if str(row["Sector2Time"]) != "NaT" else int(lap_time * 0.4 * 1_000_000)
        s3 = int(lap_time * 1_000_000) - s1 - s2
        conn.execute(
            "INSERT OR REPLACE INTO laps VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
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

    # 3. Ingest fastest-lap telemetry for top 2 drivers & compute 25-bin micro-sectors
    telem_count = 0
    top_drivers = list(laps_df["Driver"].dropna().unique())[:2]
    fastest_tels = {}
    for dcode in top_drivers:
        fl = laps_df.pick_drivers(dcode).pick_fastest()
        if fl is None:
            continue
        tel = fl.get_car_data().add_distance()
        fastest_tels[dcode] = tel
        lap_num = int(fl["LapNumber"])
        for _, trow in tel.iterrows():
            conn.execute(
                "INSERT INTO telemetry_samples VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    sid,
                    dcode,
                    lap_num,
                    float(trow["Distance"]),
                    float(trow["Speed"]),
                    float(trow["Throttle"]),
                    int(bool(trow["Brake"])),
                    int(trow["nGear"]),
                    1 if int(trow["DRS"]) >= 10 else 0,
                    float(trow["Time"].total_seconds()),
                ],
            )
            telem_count += 1

    # Compute 25-bin micro-sector dominance from real FastF1 distance vs time
    if len(fastest_tels) == 2:
        da, db = top_drivers[0], top_drivers[1]
        ta, tb = fastest_tels[da], fastest_tels[db]
        max_d = float(min(ta["Distance"].max(), tb["Distance"].max()))
        edges = np.linspace(0.0, max_d, n_micro_sectors + 1)
        for idx in range(n_micro_sectors):
            s_d, e_d = float(edges[idx]), float(edges[idx + 1])
            dt_a = float(np.interp(e_d, ta["Distance"], ta["Time"].dt.total_seconds()) - np.interp(s_d, ta["Distance"], ta["Time"].dt.total_seconds()))
            dt_b = float(np.interp(e_d, tb["Distance"], tb["Time"].dt.total_seconds()) - np.interp(s_d, tb["Distance"], tb["Time"].dt.total_seconds()))
            faster = da if dt_a <= dt_b else db
            conn.execute(
                "INSERT OR REPLACE INTO micro_sectors VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [sid, grand_prix.lower(), idx + 1, f"Mini-Sector {idx + 1}", round(s_d, 1), round(e_d, 1), da, db, round(dt_a, 3), round(dt_b, 3), faster, round(abs(dt_a - dt_b), 3)],
            )

    # 4. Ingest race control messages
    rc_count = 0
    if hasattr(session, "race_control_messages") and session.race_control_messages is not None:
        for _, m in session.race_control_messages.iterrows():
            conn.execute(
                "INSERT INTO race_control_events VALUES (?, ?, ?, ?, ?)",
                [
                    sid,
                    int(m.get("Lap") or 1),
                    str(m.get("Category", "FIA")),
                    str(m.get("Message", "")),
                    str(m.get("Flag") or m.get("Category") or "FIA").upper(),
                ],
            )
            rc_count += 1

    conn.close()
    return {
        "session_id": sid,
        "drivers_ingested": drivers_ingested,
        "laps_ingested": inserted_laps,
        "telemetry_samples": telem_count,
        "race_control_events": rc_count,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ingest a real F1 session via FastF1 into PitwallPRO.")
    parser.add_argument("year", type=int)
    parser.add_argument("grand_prix", type=str)
    parser.add_argument("session_type", type=str, default="R", nargs="?")
    args = parser.parse_args()
    print(ingest_fastf1_session(args.year, args.grand_prix, args.session_type))
