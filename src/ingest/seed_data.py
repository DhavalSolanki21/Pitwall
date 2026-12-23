"""Deterministic physics-based F1 race & telemetry seeder for DuckDB."""
from __future__ import annotations
import math
import random
from typing import Any

import numpy as np

from src.db import get_connection, init_schema
from src.ingest.circuits_data import CIRCUITS, get_circuit_svg_json

DRIVERS_CATALOG = [
    ("HAM", "Lewis Hamilton", "Mercedes", "#00d2be"),
    ("NOR", "Lando Norris", "McLaren", "#ff8000"),
    ("VER", "Max Verstappen", "Red Bull Racing", "#3671c6"),
    ("PIA", "Oscar Piastri", "McLaren", "#f59e0b"),
    ("SAI", "Carlos Sainz", "Ferrari", "#e8002d"),
    ("LEC", "Charles Leclerc", "Ferrari", "#dc2626"),
    ("RUS", "George Russell", "Mercedes", "#229971"),
    ("ALO", "Fernando Alonso", "Aston Martin", "#0093cc"),
]

SESSIONS_CONFIG: list[dict[str, Any]] = [
    {
        "session_id": "2024_italian_race",
        "season": 2024,
        "grand_prix": "Italian GP",
        "circuit_id": "monza",
        "session_type": "Race",
        "rain_start_lap": None,
        "rain_end_lap": None,
        "order": ["LEC", "PIA", "NOR", "SAI", "HAM", "VER", "RUS", "ALO"],
        "gaps": [0.0, 2.664, 6.153, 15.621, 22.820, 37.932, 44.110, 58.240],
        "fastest_driver": "NOR",
        "fastest_lap_s": 81.432,
        "fastest_lap_num": 53,
        "base_lap_s": 82.4,
    },
    {
        "session_id": "2024_british_race",
        "season": 2024,
        "grand_prix": "British GP",
        "circuit_id": "silverstone",
        "session_type": "Race",
        "rain_start_lap": 27,
        "rain_end_lap": 38,
        "order": ["HAM", "VER", "NOR", "PIA", "SAI", "LEC", "RUS", "ALO"],
        "gaps": [0.0, 1.465, 7.547, 12.429, 47.318, 54.112, 62.840, 71.405],
        "fastest_driver": "SAI",
        "fastest_lap_s": 88.293,
        "fastest_lap_num": 51,
        "base_lap_s": 89.2,
    },
    {
        "session_id": "2024_belgian_race",
        "season": 2024,
        "grand_prix": "Belgian GP",
        "circuit_id": "spa",
        "session_type": "Race",
        "rain_start_lap": None,
        "rain_end_lap": None,
        "order": ["HAM", "PIA", "LEC", "VER", "NOR", "SAI", "RUS", "ALO"],
        "gaps": [0.0, 0.647, 8.023, 8.700, 9.324, 19.269, 24.510, 49.437],
        "fastest_driver": "NOR",
        "fastest_lap_s": 104.701,
        "fastest_lap_num": 44,
        "base_lap_s": 106.1,
    },
    {
        "session_id": "2024_japanese_race",
        "season": 2024,
        "grand_prix": "Japanese GP",
        "circuit_id": "suzuka",
        "session_type": "Race",
        "rain_start_lap": None,
        "rain_end_lap": None,
        "order": ["VER", "SAI", "NOR", "LEC", "ALO", "PIA", "RUS", "HAM"],
        "gaps": [0.0, 20.866, 26.500, 29.522, 44.272, 47.565, 49.951, 51.622],
        "fastest_driver": "VER",
        "fastest_lap_s": 93.706,
        "fastest_lap_num": 50,
        "base_lap_s": 94.8,
    },
    {
        "session_id": "2024_monaco_race",
        "season": 2024,
        "grand_prix": "Monaco GP",
        "circuit_id": "monaco",
        "session_type": "Race",
        "rain_start_lap": None,
        "rain_end_lap": None,
        "order": ["LEC", "PIA", "SAI", "NOR", "RUS", "VER", "HAM", "ALO"],
        "gaps": [0.0, 7.152, 7.585, 8.650, 13.309, 13.853, 14.908, 41.210],
        "fastest_driver": "HAM",
        "fastest_lap_s": 74.165,
        "fastest_lap_num": 63,
        "base_lap_s": 75.6,
    },
    {
        "session_id": "2024_singapore_race",
        "season": 2024,
        "grand_prix": "Singapore GP",
        "circuit_id": "singapore",
        "session_type": "Race",
        "rain_start_lap": None,
        "rain_end_lap": None,
        "order": ["NOR", "VER", "PIA", "RUS", "LEC", "HAM", "SAI", "ALO"],
        "gaps": [0.0, 20.945, 41.823, 61.040, 62.430, 85.248, 96.039, 101.420],
        "fastest_driver": "NOR",
        "fastest_lap_s": 94.925,
        "fastest_lap_num": 48,
        "base_lap_s": 96.4,
    },
    {
        "session_id": "2024_brazil_race",
        "season": 2024,
        "grand_prix": "São Paulo GP",
        "circuit_id": "brazil",
        "session_type": "Race",
        "rain_start_lap": 28,
        "rain_end_lap": 42,
        "order": ["VER", "NOR", "RUS", "LEC", "PIA", "HAM", "SAI", "ALO"],
        "gaps": [0.0, 19.477, 21.852, 24.410, 27.950, 34.120, 41.220, 52.840],
        "fastest_driver": "VER",
        "fastest_lap_s": 80.472,
        "fastest_lap_num": 67,
        "base_lap_s": 81.9,
    },
    {
        "session_id": "2024_austria_race",
        "season": 2024,
        "grand_prix": "Austrian GP",
        "circuit_id": "austria",
        "session_type": "Race",
        "rain_start_lap": None,
        "rain_end_lap": None,
        "order": ["RUS", "PIA", "SAI", "HAM", "VER", "NOR", "LEC", "ALO"],
        "gaps": [0.0, 1.906, 4.533, 23.142, 37.253, 41.520, 48.910, 64.110],
        "fastest_driver": "ALO",
        "fastest_lap_s": 67.694,
        "fastest_lap_num": 70,
        "base_lap_s": 68.8,
    },
]


def _compound_deg_rate(compound: str) -> float:
    return {
        "Soft": 0.095,
        "Medium": 0.048,
        "Hard": 0.026,
        "Intermediate": 0.040,
        "Wet": 0.055,
    }.get(compound, 0.045)


def _compound_offset(compound: str) -> float:
    return {
        "Soft": -0.55,
        "Medium": 0.0,
        "Hard": 0.48,
        "Intermediate": 6.8,
        "Wet": 11.2,
    }.get(compound, 0.0)


def _generate_lap_telemetry(
    rng: random.Random,
    circuit_id: str,
    driver_idx: int,
    lap_number: int,
    n_points: int = 200,
) -> list[tuple[Any, ...]]:
    """Generate physics-consistent distance-aligned telemetry for a lap."""
    cfg = CIRCUITS[circuit_id]
    length_m = cfg["length_m"]
    corners = cfg["corners"]
    distances = np.linspace(0.0, float(length_m), n_points)

    # Slight driver-specific pace signature
    driver_bias = (driver_idx % 3 - 1) * 1.8
    lap_var = ((lap_number % 5) - 2) * 0.4

    rows = []
    cum_time = 0.0
    prev_d = 0.0

    for d in distances:
        # Compute proximity to nearest corner
        min_speed = 328.0 + driver_bias + lap_var
        in_brake = 0
        throttle = 100.0
        for _, _, c_dist, apex_kph, _ in corners:
            delta_d = d - c_dist
            # Braking zone: 110m before apex to 15m before apex
            if -120.0 <= delta_d <= 80.0:
                # Smooth V-profile around apex
                sigma = 55.0 if apex_kph < 150 else 75.0
                factor = math.exp(-((delta_d / sigma) ** 2))
                local_speed = 328.0 - (328.0 - apex_kph) * factor + driver_bias * 0.5
                if local_speed < min_speed:
                    min_speed = local_speed
                if -105.0 <= delta_d <= -12.0 and apex_kph < 245:
                    in_brake = 1
                    throttle = max(0.0, 12.0 - abs(delta_d) * 0.05)
                elif -12.0 < delta_d <= 35.0:
                    throttle = min(100.0, 35.0 + (delta_d + 12.0) * 1.35)

        speed = max(62.0, min(342.0, min_speed + rng.uniform(-1.2, 1.2)))
        if in_brake:
            throttle = round(max(0.0, min(15.0, throttle + rng.uniform(-2, 2))), 1)
        else:
            throttle = round(max(20.0, min(100.0, throttle + rng.uniform(-1.5, 1.5))), 1)

        gear = max(2, min(8, int(speed // 41) + 1))
        # DRS zones on major straights (> 275 kph and not braking)
        drs_open = 1 if (speed > 276.0 and not in_brake and throttle > 95.0) else 0

        if d > prev_d:
            avg_mps = max(20.0, speed / 3.6)
            cum_time += (d - prev_d) / avg_mps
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


def seed_database(force_reset: bool = True) -> dict[str, int]:
    """Populate DuckDB with 4 complete 2024 Grands Prix, telemetry, stints, and events."""
    conn = get_connection()
    if force_reset:
        for tbl in [
            "telemetry_samples",
            "micro_sectors",
            "race_control_events",
            "laps",
            "session_drivers",
            "sessions",
            "circuit_corners",
            "circuits",
        ]:
            conn.execute(f"DROP TABLE IF EXISTS {tbl}")
    init_schema(conn)

    rng = random.Random(42)

    # 1. Insert circuits & corners
    for cid, cfg in CIRCUITS.items():
        svg_json = get_circuit_svg_json(cid)
        conn.execute(
            """
            INSERT INTO circuits VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                cid,
                cfg["name"],
                cfg["short_name"],
                cfg["country"],
                cfg["length_m"],
                cfg["total_laps"],
                cfg["pit_loss_s"],
                cfg["track_temp_c"],
                cfg["air_temp_c"],
                svg_json,
            ],
        )
        for cnum, cname, cdist, apex_kph, slabel in cfg["corners"]:
            conn.execute(
                "INSERT INTO circuit_corners VALUES (?, ?, ?, ?, ?, ?)",
                [cid, cnum, cname, float(cdist), float(apex_kph), slabel],
            )

    driver_meta = {d[0]: d for d in DRIVERS_CATALOG}
    total_laps_inserted = 0
    total_telemetry_inserted = 0

    for sc in SESSIONS_CONFIG:
        sid = sc["session_id"]
        cid = sc["circuit_id"]
        cfg = CIRCUITS[cid]
        total_laps = cfg["total_laps"]

        conn.execute(
            "INSERT INTO sessions VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
                sid,
                sc["season"],
                sc["grand_prix"],
                cid,
                sc["session_type"],
                total_laps,
                sc["rain_start_lap"],
                sc["rain_end_lap"],
            ],
        )

        # Race control events
        if sc["rain_start_lap"]:
            rc_events = [
                (sid, sc["rain_start_lap"], "INTERMEDIATE PHASE", "Rain prompts the switch to inters.", "WEATHER"),
                (sid, sc["rain_end_lap"], "SLICKS RETURN", "Leaders move back to slick tyres.", "STRATEGY"),
                (sid, total_laps, "CHEQUERED FLAG", f"{driver_meta[sc['order'][0]][1].split()[-1]} takes the win.", "FLAG"),
            ]
        else:
            rc_events = [
                (sid, 1, "LIGHTS OUT", f"{cfg['short_name']} Grand Prix underway.", "FLAG"),
                (sid, int(total_laps * 0.36), "PIT WINDOW OPEN", "Undercut window active on Medium/Hard.", "STRATEGY"),
                (sid, total_laps, "CHEQUERED FLAG", f"{driver_meta[sc['order'][0]][1].split()[-1]} takes the win.", "FLAG"),
            ]
        conn.executemany("INSERT INTO race_control_events VALUES (?, ?, ?, ?, ?)", rc_events)

        # Drivers & Laps
        lap_rows = []
        for pos_idx, dcode in enumerate(sc["order"]):
            _, full_name, team, color = driver_meta[dcode]
            final_gap = sc["gaps"][pos_idx]
            fl_s = sc["fastest_lap_s"] if dcode == sc["fastest_driver"] else round(sc["fastest_lap_s"] + 0.18 + pos_idx * 0.11, 3)
            fl_num = sc["fastest_lap_num"] if dcode == sc["fastest_driver"] else max(10, total_laps - 3 - pos_idx)

            conn.execute(
                "INSERT INTO session_drivers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [sid, dcode, full_name, team, color, pos_idx + 1, final_gap, "Finished", fl_s, fl_num],
            )

            # Define stints
            if sc["rain_start_lap"]:
                # Wet-weather 2-stop (Medium -> Inter -> Soft/Hard/Medium)
                p1 = sc["rain_start_lap"] + (pos_idx % 2)
                p2 = sc["rain_end_lap"] + (1 if dcode in ("NOR", "SAI") else 0)
                final_comp = "Soft" if dcode in ("HAM", "NOR") else ("Medium" if dcode == "PIA" else "Hard")
                stints = [(1, p1, "Medium"), (p1 + 1, p2, "Intermediate"), (p2 + 1, total_laps, final_comp)]
            else:
                p1 = int(total_laps * 0.34) + (pos_idx % 3)
                p2 = int(total_laps * 0.68) + (pos_idx % 2)
                if pos_idx % 2 == 0:
                    stints = [(1, p1, "Medium"), (p1 + 1, total_laps, "Hard")]
                else:
                    stints = [(1, p1, "Soft"), (p1 + 1, p2, "Medium"), (p2 + 1, total_laps, "Hard")]

            for lap_num in range(1, total_laps + 1):
                # Find stint
                stint_idx = 1
                compound = "Medium"
                tyre_age = lap_num
                is_pit_in = False
                is_pit_out = False
                for idx_s, (s_start, s_end, s_comp) in enumerate(stints, start=1):
                    if s_start <= lap_num <= s_end:
                        stint_idx = idx_s
                        compound = s_comp
                        tyre_age = lap_num - s_start + 1
                        is_pit_in = (lap_num == s_end and s_end < total_laps)
                        is_pit_out = (lap_num == s_start and s_start > 1)
                        break

                fuel_penalty = (total_laps - lap_num) * 0.035
                deg_penalty = _compound_deg_rate(compound) * (tyre_age ** 1.18)
                pit_penalty = 19.5 if is_pit_in else (3.2 if is_pit_out else 0.0)
                rain_extra = 0.0
                if sc["rain_start_lap"] and sc["rain_start_lap"] <= lap_num <= sc["rain_end_lap"] and compound != "Intermediate":
                    rain_extra = 4.2

                lap_time = (
                    sc["base_lap_s"]
                    + _compound_offset(compound)
                    + fuel_penalty
                    + deg_penalty
                    + pit_penalty
                    + rain_extra
                    + pos_idx * 0.04
                    + rng.uniform(-0.18, 0.18)
                )
                lap_time = round(lap_time, 3)

                s1_us = int(lap_time * 0.305 * 1_000_000)
                s2_us = int(lap_time * 0.412 * 1_000_000)
                s3_us = int(lap_time * 1_000_000) - s1_us - s2_us

                # Smoothly interpolate gap to leader
                progress = lap_num / total_laps
                if pos_idx == 0:
                    gap = 0.0
                else:
                    wave = math.sin(progress * math.pi * 2.5 + pos_idx) * 0.9
                    pit_bump = 16.0 if is_pit_in else 0.0
                    gap = max(0.25, round(final_gap * progress + wave + pit_bump, 3))

                is_acc = not (is_pit_in or is_pit_out or lap_num == 1)
                lap_rows.append((
                    sid,
                    dcode,
                    lap_num,
                    lap_time,
                    s1_us,
                    s2_us,
                    s3_us,
                    compound,
                    tyre_age,
                    stint_idx,
                    gap,
                    is_pit_in,
                    is_pit_out,
                    is_acc,
                    False,
                ))

        conn.executemany(
            "INSERT INTO laps VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            lap_rows,
        )
        total_laps_inserted += len(lap_rows)

        # Telemetry for top 4 drivers on representative laps (e.g., 15, 44, 46, total_laps - 1)
        rep_laps = sorted({15, max(2, total_laps - 8), max(3, total_laps - 6), max(4, total_laps - 2)})
        telem_rows = []
        for d_idx, dcode in enumerate(sc["order"][:4]):
            for lnum in rep_laps:
                samples = _generate_lap_telemetry(rng, cid, d_idx, lnum, n_points=200)
                for dist_m, spd, thr, brk, gear, drs, t_s in samples:
                    telem_rows.append((sid, dcode, lnum, dist_m, spd, thr, brk, gear, drs, t_s))

        conn.executemany(
            "INSERT INTO telemetry_samples VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            telem_rows,
        )
        total_telemetry_inserted += len(telem_rows)

        # Micro-sectors for Driver A (order[0]) vs Driver B (order[2] or order[1])
        da = sc["order"][0]
        db = sc["order"][2]
        ms_rows = []
        for seg_idx, seg_name, s_dist, e_dist in cfg["micro_sectors"]:
            base_seg = (e_dist - s_dist) / 60.0
            delta = round(rng.choice([-1, 1]) * rng.uniform(0.024, 0.118), 3)
            ta = round(base_seg, 3)
            tb = round(base_seg + delta, 3)
            faster = da if delta > 0 else db
            ms_rows.append((sid, cid, seg_idx, seg_name, float(s_dist), float(e_dist), da, db, ta, tb, faster, abs(delta)))
        conn.executemany(
            "INSERT INTO micro_sectors VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            ms_rows,
        )

    conn.close()
    return {
        "circuits": len(CIRCUITS),
        "sessions": len(SESSIONS_CONFIG),
        "laps": total_laps_inserted,
        "telemetry_samples": total_telemetry_inserted,
    }


if __name__ == "__main__":
    stats = seed_database(force_reset=True)
    print("Seeded DuckDB:", stats)
