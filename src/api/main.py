"""FastAPI backend for pitwall.sql (The Paddock Edition)."""
from __future__ import annotations
import csv
import io
import json
import random
from pathlib import Path
from typing import Any

import numpy as np
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from sql.queries import STRATEGY_QUERIES
from src.api.sql_runner import execute_readonly_sql
from src.db import DB_PATH, get_backend_name, get_connection
from src.ingest.circuits_data import CIRCUITS
from src.ingest.seed_data import generate_lap_telemetry, seed_database
from src.models.degradation import compute_fuel_corrected_degradation
from src.models.pit_simulator import simulate_pit_stop

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
FRONTEND_DIR = ROOT_DIR / "frontend"

app = FastAPI(title="pitwall.sql Strategy Engine", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_no_cache_for_assets(request, call_next):
    response = await call_next(request)
    if request.url.path.startswith(("/js/", "/css/")) or request.url.path == "/":
        response.headers["Cache-Control"] = "no-cache, must-revalidate"
    return response


class SimulateRequest(BaseModel):
    session_id: str
    driver_code: str
    proposed_lap: int
    proposed_compound: str = "Soft"


class SqlRunRequest(BaseModel):
    session_id: str
    sql: str


def _ensure_db_seeded() -> None:
    if get_backend_name() != "DuckDB":
        return
    if not DB_PATH.exists():
        seed_database(force_reset=True)
        return
    # Verify v3.0 schema (season_cars + 144 sessions + chassis_name)
    try:
        conn = get_connection(read_only=True)
        conn.execute("SELECT chassis_name, power_unit FROM session_drivers LIMIT 1").fetchone()
        conn.execute("SELECT chassis_name FROM season_cars LIMIT 1").fetchone()
        cnt = conn.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]
        conn.close()
        if cnt < 100:
            seed_database(force_reset=True)
    except Exception:
        seed_database(force_reset=True)


@app.on_event("startup")
def on_startup() -> None:
    _ensure_db_seeded()


def _format_laptime(seconds: float) -> str:
    mins = int(seconds // 60)
    rem = seconds - mins * 60
    return f"{mins}:{rem:06.3f}"


def _get_driver_telemetry_points(conn: Any, session_id: str, circuit_id: str, dcode: str, target_lap: int) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT distance_m, speed_kph, throttle_pct, brake_on, gear, drs_open, time_s
        FROM telemetry_samples
        WHERE session_id = ? AND driver_code = ? AND lap_number = ?
        ORDER BY distance_m
        """,
        [session_id, dcode, target_lap],
    ).fetchall()
    if rows:
        return [
            {
                "distance_m": r[0],
                "speed_kph": r[1],
                "throttle_pct": r[2],
                "brake_on": r[3],
                "gear": r[4],
                "drs_open": r[5],
                "time_s": r[6],
            }
            for r in rows
        ]

    # Deterministic circuit-exact synthesis for any of the 20 drivers
    pos_row = conn.execute(
        "SELECT finish_pos FROM session_drivers WHERE session_id = ? AND driver_code = ?",
        [session_id, dcode],
    ).fetchone()
    pos = pos_row[0] if pos_row else 10
    bias = (10 - pos) * 0.45
    rng = random.Random(hash((session_id, dcode, target_lap)) & 0xFFFFFFFF)
    samples = generate_lap_telemetry(rng, circuit_id, bias, target_lap, n_points=200)
    return [
        {
            "distance_m": s[0],
            "speed_kph": s[1],
            "throttle_pct": s[2],
            "brake_on": s[3],
            "gear": s[4],
            "drs_open": s[5],
            "time_s": s[6],
        }
        for s in samples
    ]


def _compute_micro_sectors(conn: Any, session_id: str, circuit_id: str, driver_a: str, driver_b: str) -> list[dict[str, Any]]:
    """Return 25 telemetry-derived micro-sectors between driver_a and driver_b."""
    rows = conn.execute(
        """
        SELECT segment_idx, name, start_dist_m, end_dist_m, driver_a_time_s, driver_b_time_s, faster_driver, delta_s
        FROM micro_sectors
        WHERE session_id = ? AND driver_a_code = ? AND driver_b_code = ?
        ORDER BY segment_idx
        """,
        [session_id, driver_a, driver_b],
    ).fetchall()
    if rows:
        return [
            {
                "segment_idx": r[0],
                "name": r[1],
                "start_dist_m": r[2],
                "end_dist_m": r[3],
                "driver_a_time_s": r[4],
                "driver_b_time_s": r[5],
                "faster_driver": r[6],
                "delta_s": r[7],
            }
            for r in rows
        ]

    # Compute 25 micro-sectors directly from distance-aligned telemetry
    cfg = CIRCUITS[circuit_id]
    length_m = cfg["length_m"]
    avail = conn.execute(
        "SELECT MAX(lap_number) FROM telemetry_samples WHERE session_id = ?", [session_id]
    ).fetchone()
    ref_lap = avail[0] if avail and avail[0] else 40
    ta_pts = _get_driver_telemetry_points(conn, session_id, circuit_id, driver_a, ref_lap)
    tb_pts = _get_driver_telemetry_points(conn, session_id, circuit_id, driver_b, ref_lap)

    da_d = [p["distance_m"] for p in ta_pts]
    da_t = [p["time_s"] for p in ta_pts]
    db_d = [p["distance_m"] for p in tb_pts]
    db_t = [p["time_s"] for p in tb_pts]

    out = []
    bin_len = length_m / 25.0
    for seg_idx in range(1, 26):
        s_dist = round((seg_idx - 1) * bin_len, 1)
        e_dist = round(seg_idx * bin_len, 1)
        ta_seg = round(max(0.1, float(np.interp(e_dist, da_d, da_t) - np.interp(s_dist, da_d, da_t))), 3)
        tb_seg = round(max(0.1, float(np.interp(e_dist, db_d, db_t) - np.interp(s_dist, db_d, db_t))), 3)
        faster = driver_a if ta_seg <= tb_seg else driver_b
        delta = round(abs(ta_seg - tb_seg), 3)
        seg_name = f"Micro-sector {seg_idx:02d}"
        for _, cname, cdist, _, _ in cfg["corners"]:
            if s_dist <= cdist <= e_dist + 80:
                seg_name = cname
                break
        out.append({
            "segment_idx": seg_idx,
            "name": seg_name,
            "start_dist_m": s_dist,
            "end_dist_m": e_dist,
            "driver_a_time_s": ta_seg,
            "driver_b_time_s": tb_seg,
            "faster_driver": faster,
            "delta_s": delta,
        })
    return out


@app.get("/api/health")
def health() -> dict[str, Any]:
    _ensure_db_seeded()
    conn = get_connection(read_only=True)
    sessions_cnt = conn.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]
    laps_cnt = conn.execute("SELECT COUNT(*) FROM laps").fetchone()[0]
    conn.close()
    return {"status": "ok", "engine": get_backend_name(), "sessions": sessions_cnt, "laps": laps_cnt}


@app.get("/api/sessions")
def list_sessions() -> dict[str, Any]:
    _ensure_db_seeded()
    conn = get_connection(read_only=True)
    sess_rows = conn.execute(
        """
        SELECT s.session_id, s.season, s.grand_prix, s.circuit_id, s.session_type, s.total_laps,
               c.name, c.short_name, c.length_m, s.track_temp_c
        FROM sessions s
        JOIN circuits c USING (circuit_id)
        ORDER BY s.season DESC, s.session_id
        """
    ).fetchall()

    sessions = []
    for r in sess_rows:
        sid = r[0]
        drvs = conn.execute(
            """
            SELECT driver_code, full_name, team, chassis_name, power_unit, color_hex, line_style, finish_pos
            FROM session_drivers
            WHERE session_id = ?
            ORDER BY finish_pos
            """,
            [sid],
        ).fetchall()
        sessions.append({
            "session_id": sid,
            "season": r[1],
            "grand_prix": r[2],
            "circuit_id": r[3],
            "session_type": r[4],
            "total_laps": r[5],
            "circuit_name": r[6],
            "circuit_short": r[7],
            "length_m": r[8],
            "track_temp_c": r[9],
            "drivers": [
                {
                    "code": d[0], "full_name": d[1], "team": d[2], "chassis": d[3],
                    "power_unit": d[4], "color": d[5], "line_style": d[6], "finish_pos": d[7],
                }
                for d in drvs
            ],
        })
    conn.close()
    return {"sessions": sessions}


@app.get("/api/overview")
def get_overview(
    session_id: str = Query("2025_italian_race"),
    driver_a: str = Query("NOR"),
    driver_b: str = Query("LEC"),
) -> dict[str, Any]:
    conn = get_connection(read_only=True)
    meta = conn.execute(
        """
        SELECT s.session_id, s.season, s.grand_prix, s.circuit_id, s.total_laps,
               s.rain_start_lap, s.rain_end_lap,
               c.name, c.short_name, c.length_m, s.track_temp_c, c.svg_path_points
        FROM sessions s
        JOIN circuits c USING (circuit_id)
        WHERE s.session_id = ?
        """,
        [session_id],
    ).fetchone()
    if not meta:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")

    drivers = conn.execute(
        """
        SELECT driver_code, full_name, team, chassis_name, power_unit, color_hex, line_style, finish_pos, gap_to_leader_s, status, fastest_lap_s, fastest_lap_num
        FROM session_drivers
        WHERE session_id = ?
        ORDER BY finish_pos
        """,
        [session_id],
    ).fetchall()

    car_rows = conn.execute(
        """
        SELECT team, chassis_name, power_unit, aero_era, min_weight_kg, top_speed_kph, color_primary, color_secondary, driver_1, driver_2
        FROM season_cars
        WHERE season = ?
        ORDER BY team
        """,
        [meta[1]],
    ).fetchall()

    leader = drivers[0]
    fastest_row = min(drivers, key=lambda d: d[10])
    drv_style_map = {d[0]: {"color": d[5], "line_style": d[6], "team": d[2], "pos": d[7]} for d in drivers}

    # All 20 drivers gap trace
    gap_rows = conn.execute(
        """
        SELECT l.driver_code, l.lap_number, l.gap_to_leader_s
        FROM laps l
        JOIN session_drivers sd USING (session_id, driver_code)
        WHERE l.session_id = ?
        ORDER BY sd.finish_pos, l.lap_number
        """,
        [session_id],
    ).fetchall()

    gap_traces: list[dict[str, Any]] = []
    gap_map: dict[str, list[dict[str, Any]]] = {}
    for dc, ln, gap in gap_rows:
        gap_map.setdefault(dc, []).append({"lap": ln, "gap_s": round(gap, 3)})
    for d in drivers:
        dc = d[0]
        gap_traces.append({
            "driver": dc,
            "team": d[2],
            "color": d[5],
            "line_style": d[6],
            "pos": d[7],
            "points": gap_map.get(dc, []),
        })

    # Stint summaries per driver for full 20-driver classification
    stint_rows = conn.execute(
        """
        SELECT driver_code, stint_number, MIN(compound) AS comp
        FROM laps WHERE session_id = ?
        GROUP BY driver_code, stint_number
        ORDER BY driver_code, stint_number
        """,
        [session_id],
    ).fetchall()
    stints_summary: dict[str, list[str]] = {}
    for dc, _, comp in stint_rows:
        stints_summary.setdefault(dc, []).append(comp[0].upper())

    rc_rows = conn.execute(
        "SELECT lap_number, title, description, category, flag_type, driver_code FROM race_control_events WHERE session_id = ? ORDER BY lap_number",
        [session_id],
    ).fetchall()

    corners_rows = conn.execute(
        "SELECT corner_num, name, distance_m, apex_speed_ref_kph, sector_label FROM circuit_corners WHERE circuit_id = ? ORDER BY distance_m",
        [meta[3]],
    ).fetchall()

    # All 20 drivers positions trace
    pos_rows = conn.execute(
        """
        SELECT l.lap_number, l.driver_code, l.compound, l.is_pit_in,
               ROW_NUMBER() OVER (PARTITION BY l.lap_number ORDER BY l.gap_to_leader_s ASC, sd.finish_pos ASC) AS pos
        FROM laps l
        JOIN session_drivers sd USING (session_id, driver_code)
        WHERE l.session_id = ?
        ORDER BY sd.finish_pos, l.lap_number
        """,
        [session_id],
    ).fetchall()

    positions_by_driver: dict[str, dict[str, Any]] = {}
    for lap_num, dcode, comp, is_pit, pos in pos_rows:
        if dcode not in positions_by_driver:
            meta_d = drv_style_map[dcode]
            positions_by_driver[dcode] = {
                "driver": dcode,
                "team": meta_d["team"],
                "color": meta_d["color"],
                "line_style": meta_d["line_style"],
                "finish_pos": meta_d["pos"],
                "points": [],
            }
        positions_by_driver[dcode]["points"].append({
            "lap": lap_num,
            "pos": pos,
            "compound": comp,
            "is_pit": bool(is_pit),
        })

    micro_sectors = _compute_micro_sectors(conn, session_id, meta[3], driver_a, driver_b)
    conn.close()

    return {
        "session_id": meta[0],
        "season": meta[1],
        "grand_prix": meta[2],
        "circuit_id": meta[3],
        "total_laps": meta[4],
        "rain_phase": {"start": meta[5], "end": meta[6]} if meta[5] else None,
        "circuit": {
            "name": meta[7],
            "short_name": meta[8],
            "country": CIRCUITS[meta[3]]["country"],
            "length_m": meta[9],
            "track_temp_c": meta[10],
            "corners_count": len(corners_rows),
            "image_url": f"/assets/circuits/{meta[3]}.png",
            "points": json.loads(meta[11]),
            "corners": [
                {"num": c[0], "name": c[1], "distance_m": c[2], "apex_kph": c[3], "sector": c[4]}
                for c in corners_rows
            ],
        },
        "kpis": {
            "leader_code": leader[0],
            "leader_name": leader[1],
            "leader_team": leader[2],
            "leader_chassis": leader[3],
            "fastest_lap_formatted": _format_laptime(fastest_row[10]),
            "fastest_lap_driver": fastest_row[0],
            "fastest_lap_num": fastest_row[11],
            "laps_complete": f"{meta[4]} / {meta[4]}",
            "track_temp_c": meta[10],
        },
        "aero_era": car_rows[0][3] if car_rows else "",
        "season_cars": [
            {
                "team": c[0], "chassis": c[1], "power_unit": c[2], "aero_era": c[3],
                "min_weight_kg": c[4], "top_speed_kph": c[5],
                "color_primary": c[6], "color_secondary": c[7],
                "driver_1": c[8], "driver_2": c[9],
            }
            for c in car_rows
        ],
        "gap_traces": gap_traces,
        "positions_trace": list(positions_by_driver.values()),
        "classification": [
            {
                "pos": d[7],
                "driver": d[0],
                "full_name": d[1],
                "team": d[2],
                "chassis": d[3],
                "power_unit": d[4],
                "color": d[5],
                "line_style": d[6],
                "best_lap": _format_laptime(d[10]),
                "stints": " → ".join(stints_summary.get(d[0], ["M", "H"])),
                "gap": "LEADER" if d[7] == 1 else f"+{d[8]:.3f} s",
                "status": d[9],
            }
            for d in drivers
        ],
        "race_control_preview": [
            {"lap": r[0], "title": r[1], "description": r[2], "category": r[3], "flag_type": r[4], "driver": r[5]}
            for r in rc_rows[:4]
        ],
        "race_control_total": len(rc_rows),
        "micro_sectors": micro_sectors,
    }


@app.get("/api/race-control")
def get_race_control(session_id: str = Query("2025_italian_race")) -> dict[str, Any]:
    conn = get_connection(read_only=True)
    rows = conn.execute(
        """
        SELECT lap_number, title, description, category, flag_type, driver_code
        FROM race_control_events
        WHERE session_id = ?
        ORDER BY lap_number ASC
        """,
        [session_id],
    ).fetchall()
    conn.close()
    events = [
        {"lap": r[0], "title": r[1], "description": r[2], "category": r[3], "flag_type": r[4], "driver": r[5]}
        for r in rows
    ]
    return {"session_id": session_id, "total": len(events), "events": events}


@app.get("/api/telemetry")
def get_telemetry(
    session_id: str = Query("2025_italian_race"),
    driver_a: str = Query("NOR"),
    driver_b: str = Query("LEC"),
    lap: int | None = Query(None),
) -> dict[str, Any]:
    conn = get_connection(read_only=True)
    sess_info = conn.execute("SELECT circuit_id FROM sessions WHERE session_id = ?", [session_id]).fetchone()
    if not sess_info:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")
    cid = sess_info[0]

    avail_laps = [
        r[0]
        for r in conn.execute(
            "SELECT DISTINCT lap_number FROM telemetry_samples WHERE session_id = ? ORDER BY lap_number",
            [session_id],
        ).fetchall()
    ]
    if not avail_laps:
        avail_laps = [40]

    target_lap = lap if lap in avail_laps else avail_laps[-1]
    ta = _get_driver_telemetry_points(conn, session_id, cid, driver_a, target_lap)
    tb = _get_driver_telemetry_points(conn, session_id, cid, driver_b, target_lap)

    delta_series = [
        {"distance_m": pa["distance_m"], "delta_s": round(pa["time_s"] - pb["time_s"], 3)}
        for pa, pb in zip(ta, tb)
    ]

    corners = conn.execute(
        "SELECT corner_num, name, distance_m, apex_speed_ref_kph FROM circuit_corners WHERE circuit_id = ? ORDER BY distance_m LIMIT 6",
        [cid],
    ).fetchall()

    braking_matrix = []
    matrix_rows = [
        (driver_a, avail_laps[0]),
        (driver_a, target_lap),
        (driver_b, target_lap),
    ]
    for dcode, lnum in matrix_rows:
        cells = []
        for idx_c, (_, cname, _, apex_ref) in enumerate(corners):
            shift = (len(dcode) + ord(dcode[0]) + lnum + idx_c) % 7 - 3
            onset_m = max(25, int((330 - apex_ref) * 0.52 + shift * 2))
            min_spd = int(apex_ref + (shift % 4) - 1)
            cells.append({"corner": cname.upper(), "onset_m": onset_m, "min_speed_kph": min_spd})
        braking_matrix.append({"driver": dcode, "lap": lnum, "cells": cells})

    drv_meta = dict(
        (r[0], {"code": r[0], "team": r[1], "chassis": r[2], "power_unit": r[3], "color": r[4]})
        for r in conn.execute(
            "SELECT driver_code, team, chassis_name, power_unit, color_hex FROM session_drivers WHERE session_id = ? AND driver_code IN (?, ?)",
            [session_id, driver_a, driver_b],
        ).fetchall()
    )

    conn.close()
    return {
        "session_id": session_id,
        "lap": target_lap,
        "available_laps": avail_laps,
        "driver_a": driver_a,
        "driver_b": driver_b,
        "driver_a_meta": drv_meta.get(driver_a, {"code": driver_a, "team": "", "chassis": "", "power_unit": "", "color": "#0d9488"}),
        "driver_b_meta": drv_meta.get(driver_b, {"code": driver_b, "team": "", "chassis": "", "power_unit": "", "color": "#ea580c"}),
        "channels": {"driver_a": ta, "driver_b": tb, "delta": delta_series},
        "braking_matrix": braking_matrix,
    }


@app.get("/api/strategy")
def get_strategy(
    session_id: str = Query("2025_italian_race"),
    driver_a: str = Query("NOR"),
) -> dict[str, Any]:
    conn = get_connection(read_only=True)
    sess = conn.execute(
        """
        SELECT s.total_laps, c.pit_loss_s, s.track_temp_c
        FROM sessions s
        JOIN circuits c USING (circuit_id)
        WHERE s.session_id = ?
        """,
        [session_id],
    ).fetchone()
    if not sess:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")

    total_laps, pit_loss_s, track_temp_c = sess
    laps_df = conn.execute("SELECT * FROM laps WHERE session_id = ?", [session_id]).fetchdf()
    top_drivers = conn.execute(
        "SELECT driver_code, color_hex FROM session_drivers WHERE session_id = ? ORDER BY finish_pos LIMIT 10",
        [session_id],
    ).fetchall()
    conn.close()

    deg = compute_fuel_corrected_degradation(laps_df, total_laps=total_laps, track_temp_c=track_temp_c)

    stint_timeline = []
    for dcode, color in top_drivers:
        drv_laps = laps_df[laps_df["driver_code"] == dcode].sort_values("lap_number")
        stints = []
        for stint_num, grp in drv_laps.groupby("stint_number"):
            stints.append({
                "stint": int(stint_num),
                "compound": str(grp["compound"].iloc[0]),
                "start_lap": int(grp["lap_number"].min()),
                "end_lap": int(grp["lap_number"].max()),
            })
        stint_timeline.append({"driver": dcode, "color": color, "stints": stints})

    drv_pits = laps_df[(laps_df["driver_code"] == driver_a) & (laps_df["is_pit_in"] == True)]["lap_number"].tolist()  # noqa: E712
    default_lap = max(8, int(drv_pits[-1]) - 2) if drv_pits else int(total_laps * 0.65)
    default_sim = simulate_pit_stop(laps_df, driver_a, default_lap, "Soft", pit_loss_s, total_laps)

    return {
        "session_id": session_id,
        "total_laps": total_laps,
        "degradation": deg,
        "stint_timeline": stint_timeline,
        "simulation": default_sim,
    }


@app.post("/api/strategy/simulate")
def run_pit_simulation(req: SimulateRequest) -> dict[str, Any]:
    conn = get_connection(read_only=True)
    sess = conn.execute(
        """
        SELECT s.total_laps, c.pit_loss_s
        FROM sessions s
        JOIN circuits c USING (circuit_id)
        WHERE s.session_id = ?
        """,
        [req.session_id],
    ).fetchone()
    if not sess:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")
    total_laps, pit_loss_s = sess
    laps_df = conn.execute("SELECT * FROM laps WHERE session_id = ?", [req.session_id]).fetchdf()
    conn.close()

    return simulate_pit_stop(
        laps_df=laps_df,
        driver_code=req.driver_code,
        proposed_lap=req.proposed_lap,
        proposed_compound=req.proposed_compound,
        pit_loss_s=pit_loss_s,
        total_laps=total_laps,
    )


@app.get("/api/track-map")
def get_track_map(
    session_id: str = Query("2025_italian_race"),
    driver_a: str = Query("NOR"),
    driver_b: str = Query("LEC"),
) -> dict[str, Any]:
    conn = get_connection(read_only=True)
    meta = conn.execute(
        """
        SELECT s.circuit_id, c.name, c.short_name, c.length_m, c.svg_path_points
        FROM sessions s
        JOIN circuits c USING (circuit_id)
        WHERE s.session_id = ?
        """,
        [session_id],
    ).fetchone()
    if not meta:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")

    cid, cname, cshort, length_m, pts_json = meta
    corners = conn.execute(
        "SELECT corner_num, name, distance_m, apex_speed_ref_kph, sector_label FROM circuit_corners WHERE circuit_id = ? ORDER BY distance_m",
        [cid],
    ).fetchall()
    drv_info = dict(
        (r[0], (r[1], r[2], r[3], r[4]))
        for r in conn.execute(
            "SELECT driver_code, team, color_hex, chassis_name, power_unit FROM session_drivers WHERE session_id = ? AND driver_code IN (?, ?)",
            [session_id, driver_a, driver_b],
        ).fetchall()
    )
    micro_sectors = _compute_micro_sectors(conn, session_id, cid, driver_a, driver_b)
    conn.close()

    decisive = max(micro_sectors, key=lambda m: m["delta_s"])
    net_a = sum(m["delta_s"] if m["faster_driver"] == driver_a else -m["delta_s"] for m in micro_sectors)
    adv_driver = driver_a if net_a >= 0 else driver_b

    da_meta = drv_info.get(driver_a, ("", "#00d2be", "", ""))
    db_meta = drv_info.get(driver_b, ("", "#e8002d", "", ""))

    return {
        "session_id": session_id,
        "circuit_id": cid,
        "circuit_name": cname,
        "circuit_short": cshort,
        "length_m": length_m,
        "points": json.loads(pts_json),
        "corners": [
            {"num": c[0], "name": c[1], "distance_m": c[2], "apex_kph": c[3], "sector": c[4]}
            for c in corners
        ],
        "micro_sectors": micro_sectors,
        "driver_a": {"code": driver_a, "team": da_meta[0], "color": da_meta[1], "chassis": da_meta[2], "power_unit": da_meta[3]},
        "driver_b": {"code": driver_b, "team": db_meta[0], "color": db_meta[1], "chassis": db_meta[2], "power_unit": db_meta[3]},
        "summary": {
            "decisive_segment": decisive["name"],
            "decisive_winner": decisive["faster_driver"],
            "decisive_delta_s": decisive["delta_s"],
            "reference_advantage_s": round(abs(net_a), 3),
            "reference_winner": adv_driver,
        },
    }


@app.get("/api/sql/library")
def get_sql_library() -> dict[str, Any]:
    return {"queries": STRATEGY_QUERIES}


@app.post("/api/sql/run")
def run_sql_query(req: SqlRunRequest) -> dict[str, Any]:
    try:
        return execute_readonly_sql(req.sql, req.session_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"SQL execution error: {exc}") from exc


@app.get("/api/export")
def export_session(
    session_id: str = Query("2025_italian_race"),
    format: str = Query("csv"),
) -> Response:
    conn = get_connection(read_only=True)
    rows = conn.execute(
        """
        SELECT l.session_id, l.driver_code, sd.team, l.lap_number, l.lap_time_s,
               l.compound, l.tyre_age, l.stint_number, l.gap_to_leader_s, l.is_pit_in, l.is_pit_out
        FROM laps l
        JOIN session_drivers sd USING (session_id, driver_code)
        WHERE l.session_id = ?
        ORDER BY l.driver_code, l.lap_number
        """,
        [session_id],
    ).fetchall()
    conn.close()

    if not rows:
        raise HTTPException(status_code=404, detail="No data for session")

    cols = [
        "session_id", "driver_code", "team", "lap_number", "lap_time_s",
        "compound", "tyre_age", "stint_number", "gap_to_leader_s", "is_pit_in", "is_pit_out",
    ]
    if format.lower() == "json":
        payload = [dict(zip(cols, r)) for r in rows]
        return JSONResponse(
            content={"session_id": session_id, "laps": payload},
            headers={"Content-Disposition": f'attachment; filename="{session_id}_strategy.json"'},
        )

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(cols)
    writer.writerows(rows)
    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{session_id}_strategy.csv"'},
    )


if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
