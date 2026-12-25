"""Deterministic multi-season (2022-2025) 20-driver F1 race & telemetry seeder."""
from __future__ import annotations
import math
import random
from typing import Any

import numpy as np

from src.db import get_connection, init_schema
from src.ingest.circuits_data import CIRCUITS, get_circuit_svg_json

# Official F1 Team Colors aligned with Design System Color.png
TEAM_COLORS = {
    "Red Bull Racing": "#3671c6",
    "Ferrari": "#e8002d",
    "McLaren": "#ff8000",
    "Mercedes": "#00d2be",
    "Aston Martin": "#229971",
    "Alpine": "#0093cc",
    "Williams": "#64c4ff",
    "RB": "#6692ff",
    "Haas": "#b6babd",
    "Kick Sauber": "#52e252",
}

# Full 20-driver grid (code, full_name, team, line_style)
DRIVERS_2024_2025 = [
    ("VER", "Max Verstappen", "Red Bull Racing", "solid"),
    ("PER", "Sergio Perez", "Red Bull Racing", "dashed"),
    ("LEC", "Charles Leclerc", "Ferrari", "solid"),
    ("SAI", "Carlos Sainz", "Ferrari", "dashed"),
    ("NOR", "Lando Norris", "McLaren", "solid"),
    ("PIA", "Oscar Piastri", "McLaren", "dashed"),
    ("HAM", "Lewis Hamilton", "Mercedes", "solid"),
    ("RUS", "George Russell", "Mercedes", "dashed"),
    ("ALO", "Fernando Alonso", "Aston Martin", "solid"),
    ("STR", "Lance Stroll", "Aston Martin", "dashed"),
    ("GAS", "Pierre Gasly", "Alpine", "solid"),
    ("OCO", "Esteban Ocon", "Alpine", "dashed"),
    ("ALB", "Alexander Albon", "Williams", "solid"),
    ("COL", "Franco Colapinto", "Williams", "dashed"),
    ("TSU", "Yuki Tsunoda", "RB", "solid"),
    ("LAW", "Liam Lawson", "RB", "dashed"),
    ("HUL", "Nico Hulkenberg", "Haas", "solid"),
    ("MAG", "Kevin Magnussen", "Haas", "dashed"),
    ("BOT", "Valtteri Bottas", "Kick Sauber", "solid"),
    ("ZHO", "Zhou Guanyu", "Kick Sauber", "dashed"),
]

# Representative Grand Prix templates across 12 circuits
GP_TEMPLATES: list[dict[str, Any]] = [
    {
        "slug": "italian",
        "grand_prix": "Italian GP",
        "circuit_id": "monza",
        "rain": None,
        "base_lap_s": 82.4,
        "podium_bias": ["LEC", "PIA", "NOR", "SAI", "HAM", "VER"],
    },
    {
        "slug": "british",
        "grand_prix": "British GP",
        "circuit_id": "silverstone",
        "rain": (27, 38),
        "base_lap_s": 89.2,
        "podium_bias": ["HAM", "VER", "NOR", "PIA", "SAI", "RUS"],
    },
    {
        "slug": "singapore",
        "grand_prix": "Singapore GP",
        "circuit_id": "singapore",
        "rain": None,
        "base_lap_s": 96.4,
        "podium_bias": ["NOR", "VER", "PIA", "RUS", "LEC", "HAM"],
    },
    {
        "slug": "belgian",
        "grand_prix": "Belgian GP",
        "circuit_id": "spa",
        "rain": None,
        "base_lap_s": 106.1,
        "podium_bias": ["HAM", "PIA", "LEC", "VER", "NOR", "SAI"],
    },
    {
        "slug": "japanese",
        "grand_prix": "Japanese GP",
        "circuit_id": "suzuka",
        "rain": None,
        "base_lap_s": 94.8,
        "podium_bias": ["VER", "PER", "SAI", "LEC", "NOR", "ALO"],
    },
    {
        "slug": "monaco",
        "grand_prix": "Monaco GP",
        "circuit_id": "monaco",
        "rain": None,
        "base_lap_s": 75.6,
        "podium_bias": ["LEC", "PIA", "SAI", "NOR", "RUS", "VER"],
    },
    {
        "slug": "brazil",
        "grand_prix": "São Paulo GP",
        "circuit_id": "brazil",
        "rain": (28, 42),
        "base_lap_s": 81.9,
        "podium_bias": ["VER", "OCO", "GAS", "RUS", "LEC", "NOR"],
    },
    {
        "slug": "austria",
        "grand_prix": "Austrian GP",
        "circuit_id": "austria",
        "rain": None,
        "base_lap_s": 68.8,
        "podium_bias": ["RUS", "PIA", "SAI", "HAM", "VER", "NOR"],
    },
    {
        "slug": "bahrain",
        "grand_prix": "Bahrain GP",
        "circuit_id": "bahrain",
        "rain": None,
        "base_lap_s": 93.4,
        "podium_bias": ["VER", "PER", "SAI", "LEC", "RUS", "NOR"],
    },
    {
        "slug": "baku",
        "grand_prix": "Azerbaijan GP",
        "circuit_id": "baku",
        "rain": None,
        "base_lap_s": 105.2,
        "podium_bias": ["PIA", "LEC", "RUS", "NOR", "VER", "ALO"],
    },
    {
        "slug": "usa",
        "grand_prix": "United States GP",
        "circuit_id": "usa",
        "rain": None,
        "base_lap_s": 97.6,
        "podium_bias": ["LEC", "SAI", "VER", "NOR", "PIA", "RUS"],
    },
    {
        "slug": "abudhabi",
        "grand_prix": "Abu Dhabi GP",
        "circuit_id": "abudhabi",
        "rain": None,
        "base_lap_s": 87.3,
        "podium_bias": ["NOR", "SAI", "LEC", "HAM", "RUS", "VER"],
    },
]

SEASONS = [2025, 2024, 2023, 2022]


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


def _build_race_control_feed(sid: str, cfg: dict[str, Any], order: list[str], rain: tuple[int, int] | None, rng: random.Random) -> list[tuple[Any, ...]]:
    """Build a realistic full-race FIA Race Control log (12-16 events)."""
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


def seed_database(force_reset: bool = True) -> dict[str, int]:
    """Populate DuckDB/PostgreSQL with 4 seasons (2022-2025), 12 circuits, 20 drivers/race."""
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

    # 1. Insert all 12 circuits & corners using exact PNG contours
    for cid, cfg in CIRCUITS.items():
        svg_json = get_circuit_svg_json(cid)
        conn.execute(
            "INSERT INTO circuits VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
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

    driver_meta = {d[0]: d for d in DRIVERS_2024_2025}
    all_codes = [d[0] for d in DRIVERS_2024_2025]

    total_sessions = 0
    total_laps_inserted = 0
    total_telemetry_inserted = 0

    for season in SEASONS:
        # Rotate slightly by season so 2022-2025 feel historically distinct
        season_offset = (2025 - season)
        templates = GP_TEMPLATES if season >= 2024 else GP_TEMPLATES[:6]

        for gp in templates:
            cid = gp["circuit_id"]
            cfg = CIRCUITS[cid]
            total_laps = cfg["total_laps"]
            sid = f"{season}_{gp['slug']}_race"
            track_temp = round(cfg["track_temp_c"] + (season_offset - 1.5) * 1.1, 1)

            conn.execute(
                "INSERT INTO sessions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    sid,
                    season,
                    gp["grand_prix"],
                    cid,
                    "Race",
                    total_laps,
                    gp["rain"][0] if gp["rain"] else None,
                    gp["rain"][1] if gp["rain"] else None,
                    track_temp,
                ],
            )
            total_sessions += 1

            # Build full 20-driver finishing order
            head = list(gp["podium_bias"])
            if season == 2023 and "VER" in head:
                head.remove("VER")
                head.insert(0, "VER")
            elif season == 2025 and gp["slug"] == "italian":
                head = ["NOR", "PIA", "LEC", "VER", "HAM", "RUS"]
            tail = [c for c in all_codes if c not in head]
            rng.shuffle(tail)
            order = head + tail

            rc_events = _build_race_control_feed(sid, cfg, order, gp["rain"], rng)
            conn.executemany("INSERT INTO race_control_events VALUES (?, ?, ?, ?, ?, ?, ?)", rc_events)

            lap_rows = []
            drv_rows = []
            fastest_driver = order[min(2, len(order) - 1)]
            base_lap = gp["base_lap_s"] + season_offset * 0.35
            session_best_fl = round(base_lap - 0.9, 3)

            for pos_idx, dcode in enumerate(order):
                _, full_name, team, line_style = driver_meta[dcode]
                color = TEAM_COLORS[team]
                final_gap = 0.0 if pos_idx == 0 else round(1.2 + (pos_idx ** 1.35) * 1.65 + rng.uniform(0.1, 1.4), 3)
                status = "Finished" if pos_idx < 17 else "+1 Lap"
                fl_s = session_best_fl if dcode == fastest_driver else round(session_best_fl + 0.14 + pos_idx * 0.09, 3)
                fl_num = total_laps - 2 - (pos_idx % 6)

                drv_rows.append((sid, dcode, full_name, team, color, line_style, pos_idx + 1, final_gap, status, fl_s, fl_num))

                # Define stints
                if gp["rain"]:
                    p1 = gp["rain"][0] + (pos_idx % 2)
                    p2 = gp["rain"][1] + (1 if pos_idx % 3 == 1 else 0)
                    final_comp = "Soft" if pos_idx in (0, 2, 5) else ("Medium" if pos_idx % 2 == 1 else "Hard")
                    stints = [(1, p1, "Medium"), (p1 + 1, p2, "Intermediate"), (p2 + 1, total_laps, final_comp)]
                else:
                    p1 = int(total_laps * 0.33) + (pos_idx % 4) - 1
                    p2 = int(total_laps * 0.67) + (pos_idx % 3) - 1
                    if pos_idx % 3 == 0:
                        stints = [(1, p1, "Medium"), (p1 + 1, total_laps, "Hard")]
                    elif pos_idx % 3 == 1:
                        stints = [(1, p1, "Soft"), (p1 + 1, p2, "Medium"), (p2 + 1, total_laps, "Hard")]
                    else:
                        stints = [(1, p1 + 3, "Hard"), (p1 + 4, total_laps, "Medium")]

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
                        wave = math.sin(prog * math.pi * 3.0 + pos_idx * 0.65) * (1.2 + pos_idx * 0.08)
                        pit_bump = 15.5 if is_pit_in else 0.0
                        gap = max(0.22, round(final_gap * prog + wave + pit_bump, 3))

                    is_acc = not (is_pit_in or is_pit_out or lap_num == 1)
                    lap_rows.append((sid, dcode, lap_num, lap_time, s1_us, s2_us, s3_us, compound, tyre_age, stint_idx, gap, is_pit_in, is_pit_out, is_acc, False))

            conn.executemany("INSERT INTO session_drivers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", drv_rows)
            conn.executemany("INSERT INTO laps VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", lap_rows)
            total_laps_inserted += len(lap_rows)

            # Telemetry for top 4 drivers on 2 representative laps (fast seeding; rest synthesized cleanly on-demand)
            rep_laps = sorted({max(2, total_laps - 10), max(3, total_laps - 5)})
            telem_rows = []
            telem_by_driver: dict[str, list[tuple[float, float, float, int, int, int, float]]] = {}
            for d_idx, dcode in enumerate(order[:4]):
                bias = (1.5 - d_idx) * 1.4
                for lnum in rep_laps:
                    samples = generate_lap_telemetry(rng, cid, bias, lnum, n_points=200)
                    if lnum == rep_laps[-1]:
                        telem_by_driver[dcode] = samples
                    for dist_m, spd, thr, brk, gear, drs, t_s in samples:
                        telem_rows.append((sid, dcode, lnum, dist_m, spd, thr, brk, gear, drs, t_s))

            conn.executemany("INSERT INTO telemetry_samples VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", telem_rows)
            total_telemetry_inserted += len(telem_rows)

            # 25-micro-sector dominance from telemetry time_s
            da, db = order[0], order[2]
            sa_pts = telem_by_driver[da]
            sb_pts = telem_by_driver[db]
            length_m = cfg["length_m"]
            ms_rows = []
            bin_len = length_m / 25.0
            for seg_idx in range(1, 26):
                s_dist = round((seg_idx - 1) * bin_len, 1)
                e_dist = round(seg_idx * bin_len, 1)
                # Interpolate cumulative time at start/end of bin
                ta_start = float(np.interp(s_dist, [p[0] for p in sa_pts], [p[6] for p in sa_pts]))
                ta_end = float(np.interp(e_dist, [p[0] for p in sa_pts], [p[6] for p in sa_pts]))
                tb_start = float(np.interp(s_dist, [p[0] for p in sb_pts], [p[6] for p in sb_pts]))
                tb_end = float(np.interp(e_dist, [p[0] for p in sb_pts], [p[6] for p in sb_pts]))
                ta_seg = round(max(0.1, ta_end - ta_start), 3)
                tb_seg = round(max(0.1, tb_end - tb_start), 3)
                faster = da if ta_seg <= tb_seg else db
                delta = round(abs(ta_seg - tb_seg), 3)
                # Label nearest corner if within bin
                seg_name = f"Micro-sector {seg_idx:02d}"
                for _, cname, cdist, _, _ in cfg["corners"]:
                    if s_dist <= cdist <= e_dist + 80:
                        seg_name = cname
                        break
                ms_rows.append((sid, cid, seg_idx, seg_name, s_dist, e_dist, da, db, ta_seg, tb_seg, faster, delta))
            conn.executemany("INSERT INTO micro_sectors VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", ms_rows)

    conn.close()
    return {
        "circuits": len(CIRCUITS),
        "sessions": total_sessions,
        "laps": total_laps_inserted,
        "telemetry_samples": total_telemetry_inserted,
    }


if __name__ == "__main__":
    stats = seed_database(force_reset=True)
    print("Seeded Database:", stats)
