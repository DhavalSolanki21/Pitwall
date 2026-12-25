"""Fast vectorized multi-season (2020-2025) 24-circuit 20-driver F1 seeder."""
from __future__ import annotations
import math
import random
from typing import Any

import numpy as np
import pandas as pd

from src.db import PostgresConnectionWrapper, get_connection, init_schema
from src.ingest.circuits_data import CIRCUITS, get_circuit_svg_json
from src.ingest.season_rosters import DRIVER_NAMES, SEASON_ROSTERS, TEAM_PALETTE

# Full 24-Race F1 Calendar
CALENDAR_24: list[dict[str, Any]] = [
    {"slug": "bahrain", "grand_prix": "Bahrain GP", "circuit_id": "bahrain", "rain": None, "base_lap_s": 93.4},
    {"slug": "saudi", "grand_prix": "Saudi Arabian GP", "circuit_id": "saudi", "rain": None, "base_lap_s": 91.2},
    {"slug": "australian", "grand_prix": "Australian GP", "circuit_id": "australia", "rain": None, "base_lap_s": 80.6},
    {"slug": "japanese", "grand_prix": "Japanese GP", "circuit_id": "suzuka", "rain": None, "base_lap_s": 94.8},
    {"slug": "chinese", "grand_prix": "Chinese GP", "circuit_id": "china", "rain": None, "base_lap_s": 97.1},
    {"slug": "miami", "grand_prix": "Miami GP", "circuit_id": "miami", "rain": None, "base_lap_s": 90.4},
    {"slug": "emilia", "grand_prix": "Emilia Romagna GP", "circuit_id": "imola", "rain": None, "base_lap_s": 78.9},
    {"slug": "monaco", "grand_prix": "Monaco GP", "circuit_id": "monaco", "rain": None, "base_lap_s": 75.6},
    {"slug": "canadian", "grand_prix": "Canadian GP", "circuit_id": "canada", "rain": (20, 31), "base_lap_s": 75.1},
    {"slug": "spanish", "grand_prix": "Spanish GP", "circuit_id": "barcelona", "rain": None, "base_lap_s": 77.4},
    {"slug": "austrian", "grand_prix": "Austrian GP", "circuit_id": "austria", "rain": None, "base_lap_s": 68.8},
    {"slug": "british", "grand_prix": "British GP", "circuit_id": "silverstone", "rain": (27, 38), "base_lap_s": 89.2},
    {"slug": "hungarian", "grand_prix": "Hungarian GP", "circuit_id": "hungary", "rain": None, "base_lap_s": 80.9},
    {"slug": "belgian", "grand_prix": "Belgian GP", "circuit_id": "spa", "rain": None, "base_lap_s": 106.1},
    {"slug": "dutch", "grand_prix": "Dutch GP", "circuit_id": "netherland", "rain": None, "base_lap_s": 73.8},
    {"slug": "italian", "grand_prix": "Italian GP", "circuit_id": "monza", "rain": None, "base_lap_s": 82.4},
    {"slug": "azerbaijan", "grand_prix": "Azerbaijan GP", "circuit_id": "baku", "rain": None, "base_lap_s": 105.2},
    {"slug": "singapore", "grand_prix": "Singapore GP", "circuit_id": "singapore", "rain": None, "base_lap_s": 96.4},
    {"slug": "usa", "grand_prix": "United States GP", "circuit_id": "usa", "rain": None, "base_lap_s": 97.6},
    {"slug": "mexico", "grand_prix": "Mexico City GP", "circuit_id": "mexico", "rain": None, "base_lap_s": 80.1},
    {"slug": "brazil", "grand_prix": "São Paulo GP", "circuit_id": "brazil", "rain": (28, 42), "base_lap_s": 81.9},
    {"slug": "lasvegas", "grand_prix": "Las Vegas GP", "circuit_id": "lasvegas", "rain": None, "base_lap_s": 95.3},
    {"slug": "qatar", "grand_prix": "Qatar GP", "circuit_id": "qatar", "rain": None, "base_lap_s": 84.5},
    {"slug": "abudhabi", "grand_prix": "Abu Dhabi GP", "circuit_id": "abudhabi", "rain": None, "base_lap_s": 87.3},
]


def _compound_deg_rate(compound: str) -> float:
    return {"Soft": 0.092, "Medium": 0.047, "Hard": 0.025, "Intermediate": 0.038, "Wet": 0.052}.get(compound, 0.045)


def _compound_offset(compound: str) -> float:
    return {"Soft": -0.54, "Medium": 0.0, "Hard": 0.46, "Intermediate": 6.6, "Wet": 11.0}.get(compound, 0.0)


def generate_lap_telemetry(
    rng: random.Random,
    circuit_id: str,
    driver_bias_kph: float,
    lap_number: int,
    n_points: int = 200,
) -> list[tuple[float, float, float, int, int, int, float]]:
    """Generate physics-consistent distance-aligned telemetry for any driver/lap."""
    cfg = CIRCUITS[circuit_id]
    length_m = cfg["length_m"]
    corners = cfg["corners"]
    distances = np.linspace(0.0, float(length_m), n_points)
    lap_var = ((lap_number % 5) - 2) * 0.35

    rows = []
    cum_time = 0.0
    prev_d = 0.0

    for d in distances:
        min_speed = 326.0 + driver_bias_kph + lap_var
        in_brake = 0
        throttle = 100.0
        for _, _, c_dist, apex_kph, _ in corners:
            delta_d = d - c_dist
            if -120.0 <= delta_d <= 80.0:
                sigma = 54.0 if apex_kph < 150 else 74.0
                factor = math.exp(-((delta_d / sigma) ** 2))
                local_speed = 326.0 - (326.0 - apex_kph) * factor + driver_bias_kph * 0.45
                if local_speed < min_speed:
                    min_speed = local_speed
                if -102.0 <= delta_d <= -12.0 and apex_kph < 245:
                    in_brake = 1
                    throttle = max(0.0, 11.0 - abs(delta_d) * 0.05)
                elif -12.0 < delta_d <= 35.0:
                    throttle = min(100.0, 34.0 + (delta_d + 12.0) * 1.4)

        speed = max(60.0, min(344.0, min_speed + rng.uniform(-1.1, 1.1)))
        if in_brake:
            throttle = round(max(0.0, min(14.0, throttle + rng.uniform(-1.5, 1.5))), 1)
        else:
            throttle = round(max(22.0, min(100.0, throttle + rng.uniform(-1.4, 1.4))), 1)

        gear = max(2, min(8, int(speed // 41) + 1))
        drs_open = 1 if (speed > 276.0 and not in_brake and throttle > 95.0) else 0

        if d > prev_d:
            cum_time += (d - prev_d) / max(18.0, speed / 3.6)
        prev_d = float(d)

        rows.append((
            float(round(d, 1)),
            float(round(speed, 1)),
            float(throttle),
            int(in_brake),
            int(gear),
            int(drs_open),
            float(round(cum_time, 4)),
        ))
    return rows


def _build_race_control_feed(sid: str, cfg: dict[str, Any], order: list[str], rain: tuple[int, int] | None) -> list[tuple[Any, ...]]:
    tl = cfg["total_laps"]
    c1 = cfg["corners"][0][1]
    c2 = cfg["corners"][min(2, len(cfg["corners"]) - 1)][1]
    events: list[tuple[Any, ...]] = [
        (sid, 1, "GREEN LIGHT - PIT EXIT OPEN", f"{cfg['name']} Grand Prix underway.", "FLAG", "GREEN", None),
        (sid, 2, "DRS ENABLED", "Race Control enables DRS detection zones.", "PIT", "INFO", None),
        (sid, 4, "INCIDENT NOTED", f"Turn 1 ({c1}) lap 1 contact noted — no further action.", "PENALTY", "INFO", order[8]),
        (sid, 9, "TRACK LIMITS", f"Lap time deleted for {order[6]} at {c2} (all 4 wheels off).", "TRACK_LIMITS", "INFO", order[6]),
        (sid, 14, "YELLOW FLAG", f"Brief single yellow in Sector 2 following lock-up by {order[14]}.", "FLAG", "YELLOW", order[14]),
        (sid, 15, "TRACK CLEAR", "Double green — all sectors clear.", "FLAG", "GREEN", None),
        (sid, int(tl * 0.32), "PIT WINDOW OPEN", "Optimal undercut window opens on Medium/Hard compounds.", "PIT", "INFO", None),
        (sid, int(tl * 0.42), "TRACK LIMITS WARNING", f"Black & white flag shown to {order[5]} for track limits.", "TRACK_LIMITS", "PENALTY", order[5]),
    ]
    if rain:
        events.extend([
            (sid, rain[0] - 1, "WEATHER UPDATE", "Light rain reported in Sector 3; track grip dropping.", "WEATHER", "YELLOW", None),
            (sid, rain[0], "INTERMEDIATE PHASE", "Crossover point reached — leaders box for Intermediates.", "WEATHER", "INFO", order[0]),
            (sid, rain[1], "SLICKS RETURN", "Dry racing line emerging; leaders switch back to slicks.", "WEATHER", "GREEN", order[0]),
        ])
    else:
        sc_lap = int(tl * 0.56)
        events.extend([
            (sid, sc_lap, "VIRTUAL SAFETY CAR", f"VSC deployed after debris near {c2}; pit delta active.", "FLAG", "VSC", None),
            (sid, sc_lap + 2, "VSC ENDING", "Track clear; racing resumes at end of lap.", "FLAG", "GREEN", None),
        ])
    events.extend([
        (sid, int(tl * 0.72), "TIME PENALTY", f"5-second time penalty for {order[11]} (leaving track and gaining advantage).", "PENALTY", "PENALTY", order[11]),
        (sid, tl - 4, "FASTEST LAP ATTEMPT", f"{order[2]} sets personal best purple sectors in final stint.", "PIT", "INFO", order[2]),
        (sid, tl, "CHEQUERED FLAG", f"{order[0]} takes victory at {cfg['name']}.", "FLAG", "CHEQUERED", order[0]),
    ])
    return sorted(events, key=lambda e: e[1])


def _bulk_insert(conn: Any, table: str, cols: list[str], rows: list[tuple[Any, ...]]) -> None:
    if not rows:
        return
    if isinstance(conn, PostgresConnectionWrapper):
        placeholders = ",".join(["?"] * len(cols))
        conn.executemany(f"INSERT INTO {table} VALUES ({placeholders})", rows)
    else:
        df = pd.DataFrame(rows, columns=cols)
        conn.register("_tmp_bulk", df)
        conn.execute(f"INSERT INTO {table} SELECT * FROM _tmp_bulk")
        conn.unregister("_tmp_bulk")


def seed_database(force_reset: bool = True) -> dict[str, int]:
    """Populate DuckDB/PostgreSQL with 6 seasons (2020-2025) x 24 GPs = 144 races & car specs."""
    conn = get_connection()
    if force_reset:
        for tbl in [
            "telemetry_samples",
            "micro_sectors",
            "race_control_events",
            "laps",
            "session_drivers",
            "sessions",
            "season_cars",
            "circuit_corners",
            "circuits",
        ]:
            conn.execute(f"DROP TABLE IF EXISTS {tbl}")
    init_schema(conn)

    rng = random.Random(42)

    # 1. Insert all 24 circuits & corners
    circuit_rows = []
    corner_rows = []
    for cid, cfg in CIRCUITS.items():
        svg_json = get_circuit_svg_json(cid)
        circuit_rows.append((
            cid, cfg["name"], cfg["short_name"], cfg["country"],
            cfg["length_m"], cfg["total_laps"], cfg["pit_loss_s"],
            cfg["track_temp_c"], cfg["air_temp_c"], svg_json,
        ))
        for cnum, cname, cdist, apex_kph, slabel in cfg["corners"]:
            corner_rows.append((cid, cnum, cname, float(cdist), float(apex_kph), slabel))

    _bulk_insert(conn, "circuits", ["circuit_id", "name", "short_name", "country", "length_m", "total_laps", "pit_loss_s", "track_temp_c", "air_temp_c", "svg_path_points"], circuit_rows)
    _bulk_insert(conn, "circuit_corners", ["circuit_id", "corner_num", "name", "distance_m", "apex_speed_ref_kph", "sector_label"], corner_rows)

    # 2. Insert season_cars (2020-2025 constructor specs)
    car_rows = []
    season_driver_lookup: dict[int, dict[str, dict[str, Any]]] = {}
    for season, info in SEASON_ROSTERS.items():
        era = info["aero_era"]
        dmap: dict[str, dict[str, Any]] = {}
        for team, chassis, pu, wt, spd, d1, d2 in info["cars"]:
            c1, c2 = TEAM_PALETTE.get(team, ("#3671c6", "#93c5fd"))
            car_rows.append((season, team, chassis, pu, era, wt, spd, c1, c2, d1, d2))
            dmap[d1] = {"full_name": DRIVER_NAMES.get(d1, d1), "team": team, "chassis": chassis, "pu": pu, "color": c1, "line_style": "solid"}
            dmap[d2] = {"full_name": DRIVER_NAMES.get(d2, d2), "team": team, "chassis": chassis, "pu": pu, "color": c2, "line_style": "dashed"}
        season_driver_lookup[season] = dmap

    _bulk_insert(conn, "season_cars", ["season", "team", "chassis_name", "power_unit", "aero_era", "min_weight_kg", "top_speed_kph", "color_primary", "color_secondary", "driver_1", "driver_2"], car_rows)

    # 3. Seed all 6 seasons x 24 GPs = 144 sessions
    sess_rows = []
    drv_rows = []
    rc_rows = []
    lap_rows = []
    telem_rows = []

    featured_telem_slugs = {"italian", "british", "singapore", "monaco", "belgian", "japanese", "bahrain", "abudhabi"}

    for season in sorted(SEASON_ROSTERS.keys(), reverse=True):
        dmap = season_driver_lookup[season]
        base_codes = list(dmap.keys())
        season_offset = 2025 - season

        for gp_idx, gp in enumerate(CALENDAR_24):
            cid = gp["circuit_id"]
            cfg = CIRCUITS[cid]
            total_laps = cfg["total_laps"]
            sid = f"{season}_{gp['slug']}_race"
            track_temp = round(cfg["track_temp_c"] + ((season_offset + gp_idx) % 5 - 2) * 0.9, 1)

            sess_rows.append((
                sid, season, gp["grand_prix"], cid, "Race", total_laps,
                gp["rain"][0] if gp["rain"] else None,
                gp["rain"][1] if gp["rain"] else None,
                track_temp,
            ))

            # Deterministic season-realistic driver order with subtle GP variation
            order = list(base_codes)
            shift = (gp_idx * 3 + season_offset) % 5
            if shift > 0:
                order[0], order[shift] = order[shift], order[0]
            if (gp_idx + season) % 4 == 1:
                order[1], order[4] = order[4], order[1]
            # Slight midfield shuffle
            mid = order[6:16]
            rng.shuffle(mid)
            order[6:16] = mid

            rc_rows.extend(_build_race_control_feed(sid, cfg, order, gp["rain"]))

            fastest_driver = order[min(2, len(order) - 1)]
            base_lap = gp["base_lap_s"] + season_offset * 0.45
            session_best_fl = round(base_lap - 0.9, 3)

            for pos_idx, dcode in enumerate(order):
                meta = dmap[dcode]
                final_gap = 0.0 if pos_idx == 0 else round(1.2 + (pos_idx ** 1.32) * 1.55 + rng.uniform(0.1, 1.3), 3)
                status = "Finished" if pos_idx < 17 else "+1 Lap"
                fl_s = session_best_fl if dcode == fastest_driver else round(session_best_fl + 0.14 + pos_idx * 0.09, 3)
                fl_num = total_laps - 2 - (pos_idx % 6)

                drv_rows.append((
                    sid, dcode, meta["full_name"], meta["team"], meta["chassis"], meta["pu"],
                    meta["color"], meta["line_style"], pos_idx + 1, final_gap, status, fl_s, fl_num,
                ))

                if gp["rain"]:
                    p1 = gp["rain"][0] + (pos_idx % 3) - 1
                    p2 = gp["rain"][1] + (pos_idx % 4) - 1
                    final_comp = "Soft" if pos_idx in (0, 2, 5) else ("Medium" if pos_idx % 2 == 1 else "Hard")
                    stints = [(1, p1, "Medium"), (p1 + 1, p2, "Intermediate"), (p2 + 1, total_laps, final_comp)]
                else:
                    p1 = max(8, int(total_laps * 0.24) + ((pos_idx * 3) % 11) - 4)
                    p2 = min(total_laps - 6, max(p1 + 12, int(total_laps * 0.58) + ((pos_idx * 5) % 11) - 4))
                    if pos_idx % 3 == 0:
                        stints = [(1, p1 + 3, "Medium"), (p1 + 4, total_laps, "Hard")]
                    elif pos_idx % 3 == 1:
                        stints = [(1, p1, "Soft"), (p1 + 1, p2, "Medium"), (p2 + 1, total_laps, "Hard")]
                    else:
                        stints = [(1, p1 + 6, "Hard"), (p1 + 7, total_laps, "Medium")]

                grid_offset = (pos_idx % 3 - 1) * 1.1 if pos_idx > 1 else 0.0
                start_gap = 0.0 if pos_idx == 0 else max(0.35, pos_idx * 0.55 + grid_offset)

                for lap_num in range(1, total_laps + 1):
                    stint_idx, compound, tyre_age = 1, "Medium", lap_num
                    is_pit_in, is_pit_out = False, False
                    for idx_s, (s_start, s_end, s_comp) in enumerate(stints, start=1):
                        if s_start <= lap_num <= s_end:
                            stint_idx, compound = idx_s, s_comp
                            tyre_age = lap_num - s_start + 1
                            is_pit_in = (lap_num == s_end and s_end < total_laps)
                            is_pit_out = (lap_num == s_start and s_start > 1)
                            break

                    fuel_penalty = (total_laps - lap_num) * 0.035
                    deg_penalty = _compound_deg_rate(compound) * (tyre_age ** 1.16)
                    pit_penalty = (cfg["pit_loss_s"] - 2.0) if is_pit_in else (2.8 if is_pit_out else 0.0)
                    rain_extra = 4.1 if (gp["rain"] and gp["rain"][0] <= lap_num <= gp["rain"][1] and compound != "Intermediate") else 0.0
                    temp_adj = (track_temp - 30.0) * 0.012

                    lap_time = round(
                        base_lap + _compound_offset(compound) + fuel_penalty + deg_penalty + pit_penalty + rain_extra + temp_adj + pos_idx * 0.055 + rng.uniform(-0.16, 0.16),
                        3,
                    )
                    s1_us = int(lap_time * 0.304 * 1_000_000)
                    s2_us = int(lap_time * 0.414 * 1_000_000)
                    s3_us = int(lap_time * 1_000_000) - s1_us - s2_us

                    prog = lap_num / total_laps
                    if pos_idx == 0:
                        gap = 0.0
                    else:
                        wave = math.sin(prog * math.pi * 2.0 + pos_idx * 0.7) * 0.85
                        pit_bump = 8.5 if is_pit_in else (3.5 if is_pit_out else 0.0)
                        gap = max(0.25, round(start_gap * (1.0 - prog) + final_gap * prog + wave + pit_bump, 3))

                    is_acc = not (is_pit_in or is_pit_out or lap_num == 1)
                    lap_rows.append((sid, dcode, lap_num, lap_time, s1_us, s2_us, s3_us, compound, tyre_age, stint_idx, gap, is_pit_in, is_pit_out, is_acc, False))

            # Store telemetry for top 2 drivers on representative lap for featured GPs (rest synthesized smoothly on-demand)
            if gp["slug"] in featured_telem_slugs and season >= 2024:
                rep_lap = max(3, total_laps - 5)
                for d_idx, dcode in enumerate(order[:2]):
                    samples = generate_lap_telemetry(rng, cid, (1.5 - d_idx) * 1.4, rep_lap, n_points=200)
                    for dist_m, spd, thr, brk, gear, drs, t_s in samples:
                        telem_rows.append((sid, dcode, rep_lap, dist_m, spd, thr, brk, gear, drs, t_s))

    _bulk_insert(conn, "sessions", ["session_id", "season", "grand_prix", "circuit_id", "session_type", "total_laps", "rain_start_lap", "rain_end_lap", "track_temp_c"], sess_rows)
    _bulk_insert(conn, "session_drivers", ["session_id", "driver_code", "full_name", "team", "chassis_name", "power_unit", "color_hex", "line_style", "finish_pos", "gap_to_leader_s", "status", "fastest_lap_s", "fastest_lap_num"], drv_rows)
    _bulk_insert(conn, "race_control_events", ["session_id", "lap_number", "title", "description", "category", "flag_type", "driver_code"], rc_rows)
    _bulk_insert(conn, "laps", ["session_id", "driver_code", "lap_number", "lap_time_s", "sector_1_us", "sector_2_us", "sector_3_us", "compound", "tyre_age", "stint_number", "gap_to_leader_s", "is_pit_in", "is_pit_out", "is_accurate", "is_deleted"], lap_rows)
    _bulk_insert(conn, "telemetry_samples", ["session_id", "driver_code", "lap_number", "distance_m", "speed_kph", "throttle_pct", "brake_on", "gear", "drs_open", "time_s"], telem_rows)

    conn.close()
    return {
        "circuits": len(CIRCUITS),
        "seasons": len(SEASON_ROSTERS),
        "sessions": len(sess_rows),
        "laps": len(lap_rows),
        "telemetry_samples": len(telem_rows),
    }


if __name__ == "__main__":
    stats = seed_database(force_reset=True)
    print("Seeded Database:", stats)
