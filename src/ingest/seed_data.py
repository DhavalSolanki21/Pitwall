"""Deterministic physics-based multi-season (2022-2024) 20-driver F1 seeder for DuckDB."""
from __future__ import annotations
import math
import random
from typing import Any

import numpy as np

from src.db import get_connection, init_schema
from src.ingest.circuits_data import CIRCUITS, get_circuit_svg_json

# Official F1 Team Colors (aligned with Design System Color.png)
DRIVERS_CATALOG = [
    ("VER", "Max Verstappen", "Red Bull Racing", "#3671c6"),
    ("PER", "Sergio Pérez", "Red Bull Racing", "#1d4ed8"),
    ("LEC", "Charles Leclerc", "Ferrari", "#e8002d"),
    ("SAI", "Carlos Sainz", "Ferrari", "#b91c1c"),
    ("NOR", "Lando Norris", "McLaren", "#ff8000"),
    ("PIA", "Oscar Piastri", "McLaren", "#f59e0b"),
    ("HAM", "Lewis Hamilton", "Mercedes", "#00d2be"),
    ("RUS", "George Russell", "Mercedes", "#0d9488"),
    ("ALO", "Fernando Alonso", "Aston Martin", "#229971"),
    ("STR", "Lance Stroll", "Aston Martin", "#15803d"),
    ("GAS", "Pierre Gasly", "Alpine", "#0093cc"),
    ("OCO", "Esteban Ocon", "Alpine", "#0284c7"),
    ("ALB", "Alexander Albon", "Williams", "#2563eb"),
    ("SAR", "Logan Sargeant", "Williams", "#60a5fa"),
    ("TSU", "Yuki Tsunoda", "Racing Bulls", "#6692ff"),
    ("RIC", "Daniel Ricciardo", "Racing Bulls", "#4f46e5"),
    ("HUL", "Nico Hülkenberg", "Haas", "#6b7280"),
    ("MAG", "Kevin Magnussen", "Haas", "#4b5563"),
    ("BOT", "Valtteri Bottas", "Sauber", "#22c55e"),
    ("ZHO", "Guanyu Zhou", "Sauber", "#16a34a"),
]

BASE_GP_TEMPLATES = [
    {
        "slug": "italian_race",
        "grand_prix": "Italian GP",
        "circuit_id": "monza",
        "base_lap_s": 82.4,
        "fastest_lap_s": 81.432,
        "rain": None,
        "winners": {
            2024: ["LEC", "PIA", "NOR", "SAI", "HAM", "VER", "RUS", "PER", "ALO", "ALB"],
            2023: ["VER", "PER", "SAI", "LEC", "RUS", "HAM", "ALB", "NOR", "ALO", "BOT"],
            2022: ["VER", "LEC", "RUS", "SAI", "HAM", "PER", "NOR", "GAS", "ALO", "BOT"],
        },
    },
    {
        "slug": "british_race",
        "grand_prix": "British GP",
        "circuit_id": "silverstone",
        "base_lap_s": 89.2,
        "fastest_lap_s": 88.293,
        "rain": (27, 38),
        "winners": {
            2024: ["HAM", "VER", "NOR", "PIA", "SAI", "HUL", "STR", "ALO", "ALB", "TSU"],
            2023: ["VER", "NOR", "HAM", "PIA", "RUS", "PER", "ALO", "ALB", "LEC", "SAI"],
            2022: ["SAI", "PER", "HAM", "LEC", "ALO", "NOR", "VER", "GAS", "TSU", "STR"],
        },
    },
    {
        "slug": "belgian_race",
        "grand_prix": "Belgian GP",
        "circuit_id": "spa",
        "base_lap_s": 106.1,
        "fastest_lap_s": 104.701,
        "rain": None,
        "winners": {
            2024: ["HAM", "PIA", "LEC", "VER", "NOR", "SAI", "PER", "ALO", "OCO", "RIC"],
            2023: ["VER", "PER", "LEC", "HAM", "ALO", "RUS", "NOR", "OCO", "STR", "TSU"],
            2022: ["VER", "PER", "SAI", "RUS", "ALO", "LEC", "OCO", "GAS", "ALB", "STR"],
        },
    },
    {
        "slug": "japanese_race",
        "grand_prix": "Japanese GP",
        "circuit_id": "suzuka",
        "base_lap_s": 94.8,
        "fastest_lap_s": 93.706,
        "rain": None,
        "winners": {
            2024: ["VER", "PER", "SAI", "LEC", "NOR", "ALO", "RUS", "PIA", "HAM", "TSU"],
            2023: ["VER", "NOR", "PIA", "LEC", "HAM", "SAI", "RUS", "ALO", "GAS", "OCO"],
            2022: ["VER", "PER", "LEC", "OCO", "HAM", "ALO", "RUS", "STR", "NOR", "BOT"],
        },
    },
    {
        "slug": "monaco_race",
        "grand_prix": "Monaco GP",
        "circuit_id": "monaco",
        "base_lap_s": 75.6,
        "fastest_lap_s": 74.165,
        "rain": None,
        "winners": {
            2024: ["LEC", "PIA", "SAI", "NOR", "RUS", "VER", "HAM", "TSU", "ALB", "GAS"],
            2023: ["VER", "ALO", "OCO", "HAM", "RUS", "LEC", "GAS", "SAI", "NOR", "PIA"],
            2022: ["PER", "SAI", "VER", "LEC", "RUS", "NOR", "ALO", "HAM", "BOT", "GAS"],
        },
    },
    {
        "slug": "singapore_race",
        "grand_prix": "Singapore GP",
        "circuit_id": "singapore",
        "base_lap_s": 96.4,
        "fastest_lap_s": 94.925,
        "rain": None,
        "winners": {
            2024: ["NOR", "VER", "PIA", "RUS", "LEC", "HAM", "SAI", "ALO", "HUL", "PER"],
            2023: ["SAI", "NOR", "HAM", "LEC", "VER", "GAS", "PIA", "PER", "ALO", "MAG"],
            2022: ["PER", "LEC", "SAI", "NOR", "RIC", "STR", "VER", "GAS", "HAM", "BOT"],
        },
    },
    {
        "slug": "brazil_race",
        "grand_prix": "São Paulo GP",
        "circuit_id": "brazil",
        "base_lap_s": 81.9,
        "fastest_lap_s": 80.472,
        "rain": (28, 42),
        "winners": {
            2024: ["VER", "OCO", "GAS", "RUS", "LEC", "NOR", "TSU", "PIA", "HAM", "ALO"],
            2023: ["VER", "NOR", "ALO", "PER", "STR", "SAI", "GAS", "HAM", "TSU", "OCO"],
            2022: ["RUS", "HAM", "SAI", "LEC", "ALO", "VER", "PER", "OCO", "BOT", "STR"],
        },
    },
    {
        "slug": "austria_race",
        "grand_prix": "Austrian GP",
        "circuit_id": "austria",
        "base_lap_s": 68.8,
        "fastest_lap_s": 67.694,
        "rain": None,
        "winners": {
            2024: ["RUS", "PIA", "SAI", "HAM", "VER", "HUL", "PER", "MAG", "RIC", "GAS"],
            2023: ["VER", "LEC", "PER", "NOR", "ALO", "SAI", "RUS", "HAM", "STR", "GAS"],
            2022: ["LEC", "VER", "HAM", "RUS", "OCO", "NOR", "MAG", "BOT", "RIC", "STR"],
        },
    },
]


def _build_sessions() -> list[dict[str, Any]]:
    all_codes = [d[0] for d in DRIVERS_CATALOG]
    sessions = []
    for season in (2024, 2023, 2022):
        for tpl in BASE_GP_TEMPLATES:
            top10 = tpl["winners"][season]
            rest = [c for c in all_codes if c not in top10]
            order = top10 + rest
            gaps = [0.0] + [round(1.5 + i * 2.8 + (i ** 1.35) * 0.65, 3) for i in range(1, len(order))]
            rain = tpl["rain"] if season == 2024 else None
            sessions.append({
                "session_id": f"{season}_{tpl['slug']}",
                "season": season,
                "grand_prix": tpl["grand_prix"],
                "circuit_id": tpl["circuit_id"],
                "session_type": "Race",
                "rain_start_lap": rain[0] if rain else None,
                "rain_end_lap": rain[1] if rain else None,
                "order": order,
                "gaps": gaps,
                "fastest_driver": order[2],
                "fastest_lap_s": round(tpl["fastest_lap_s"] + (2024 - season) * 0.35, 3),
                "fastest_lap_num": 49,
                "base_lap_s": round(tpl["base_lap_s"] + (2024 - season) * 0.35, 2),
            })
    return sessions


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
    n_points: int = 160,
) -> list[tuple[Any, ...]]:
    """Generate physics-consistent distance-aligned telemetry for a lap."""
    cfg = CIRCUITS[circuit_id]
    length_m = cfg["length_m"]
    corners = cfg["corners"]
    distances = np.linspace(0.0, float(length_m), n_points)

    # Distinct pace & braking signature per driver so same-team comparisons show real delta
    driver_bias = ((driver_idx % 5) - 2) * 2.4
    lap_var = ((lap_number % 5) - 2) * 0.5

    rows = []
    cum_time = 0.0
    prev_d = 0.0

    for d in distances:
        min_speed = 328.0 + driver_bias + lap_var
        in_brake = 0
        throttle = 100.0
        for _, _, c_dist, apex_kph, _ in corners:
            delta_d = d - c_dist
            if -120.0 <= delta_d <= 80.0:
                sigma = 55.0 if apex_kph < 150 else 75.0
                factor = math.exp(-((delta_d / sigma) ** 2))
                local_speed = 328.0 - (328.0 - apex_kph) * factor + driver_bias * 0.65
                if local_speed < min_speed:
                    min_speed = local_speed
                if -105.0 <= delta_d <= -12.0 and apex_kph < 245:
                    in_brake = 1
                    throttle = max(0.0, 12.0 - abs(delta_d) * 0.05)
                elif -12.0 < delta_d <= 35.0:
                    throttle = min(100.0, 35.0 + (delta_d + 12.0) * 1.35)

        speed = max(62.0, min(342.0, min_speed + rng.uniform(-1.0, 1.0)))
        if in_brake:
            throttle = round(max(0.0, min(15.0, throttle + rng.uniform(-2, 2))), 1)
        else:
            throttle = round(max(20.0, min(100.0, throttle + rng.uniform(-1.5, 1.5))), 1)

        gear = max(2, min(8, int(speed // 41) + 1))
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
    """Populate DuckDB with 2022-2024 seasons, 20 drivers/race, telemetry, stints, and full RC logs."""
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

    driver_meta = {d[0]: d for d in DRIVERS_CATALOG}
    sessions_cfg = _build_sessions()
    total_laps_inserted = 0
    total_telemetry_inserted = 0

    for sc in sessions_cfg:
        sid = sc["session_id"]
        cid = sc["circuit_id"]
        cfg = CIRCUITS[cid]
        total_laps = cfg["total_laps"]

        conn.execute(
            "INSERT INTO sessions VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [sid, sc["season"], sc["grand_prix"], cid, sc["session_type"], total_laps, sc["rain_start_lap"], sc["rain_end_lap"]],
        )

        # Rich FIA Race Control log (9 events per race)
        winner_last = driver_meta[sc["order"][0]][1].split()[-1]
        rc_events = [
            (sid, 1, "GREEN LIGHT - PIT EXIT OPEN", f"{cfg['short_name']} Grand Prix formation lap & lights out.", "FLAG"),
            (sid, 2, "DRS ENABLED", "Race Control enables DRS detection zones.", "STRATEGY"),
            (sid, 11, "TRACK LIMITS WARNING", f"Black & white flag noted at {cfg['corners'][1][1]}.", "STEWARDS"),
            (sid, int(total_laps * 0.32), "PIT WINDOW OPEN", "Undercut window active on Medium/Hard compounds.", "STRATEGY"),
        ]
        if sc["rain_start_lap"]:
            rc_events.extend([
                (sid, sc["rain_start_lap"], "INTERMEDIATE PHASE", "Track damp — leaders switch to Intermediate tyres.", "WEATHER"),
                (sid, sc["rain_start_lap"] + 4, "YELLOW FLAG SECTOR 2", "Brief low-grip excursion; cleared within 1 lap.", "SAFETY"),
                (sid, sc["rain_end_lap"], "SLICKS RETURN", "Racing line drying — leaders box for slicks.", "STRATEGY"),
            ])
        else:
            rc_events.extend([
                (sid, int(total_laps * 0.48), "VIRTUAL SAFETY CAR", "Debris cleared on exit of Sector 2; VSC ending.", "SAFETY"),
                (sid, int(total_laps * 0.65), "SECOND STINT CROSSOVER", "Hard compound pace stabilizes under lighter fuel.", "STRATEGY"),
            ])
        rc_events.extend([
            (sid, total_laps - 3, "FASTEST LAP ATTEMPT", f"{sc['fastest_driver']} sets purple sectors on low fuel.", "FLAG"),
            (sid, total_laps, "CHEQUERED FLAG", f"{winner_last} takes the {sc['season']} {sc['grand_prix']} victory.", "FLAG"),
        ])
        conn.executemany("INSERT INTO race_control_events VALUES (?, ?, ?, ?, ?)", rc_events)

        lap_rows = []
        for pos_idx, dcode in enumerate(sc["order"]):
            _, full_name, team, color = driver_meta[dcode]
            final_gap = sc["gaps"][pos_idx]
            fl_s = sc["fastest_lap_s"] if dcode == sc["fastest_driver"] else round(sc["fastest_lap_s"] + 0.14 + pos_idx * 0.08, 3)
            fl_num = sc["fastest_lap_num"] if dcode == sc["fastest_driver"] else max(10, total_laps - 3 - (pos_idx % 8))

            conn.execute(
                "INSERT INTO session_drivers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [sid, dcode, full_name, team, color, pos_idx + 1, final_gap, "Finished" if pos_idx < 18 else "+1 Lap", fl_s, fl_num],
            )

            if sc["rain_start_lap"]:
                p1 = sc["rain_start_lap"] + (pos_idx % 2)
                p2 = sc["rain_end_lap"] + (1 if dcode in ("NOR", "SAI") else 0)
                final_comp = "Soft" if dcode in ("HAM", "NOR") else ("Medium" if dcode == "PIA" else "Hard")
                stints = [(1, p1, "Medium"), (p1 + 1, p2, "Intermediate"), (p2 + 1, total_laps, final_comp)]
            else:
                p1 = int(total_laps * 0.34) + (pos_idx % 4)
                p2 = int(total_laps * 0.68) + (pos_idx % 3)
                if pos_idx % 2 == 0:
                    stints = [(1, p1, "Medium"), (p1 + 1, total_laps, "Hard")]
                else:
                    stints = [(1, p1, "Soft"), (p1 + 1, p2, "Medium"), (p2 + 1, total_laps, "Hard")]

            for lap_num in range(1, total_laps + 1):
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
                rain_extra = 4.2 if (sc["rain_start_lap"] and sc["rain_start_lap"] <= lap_num <= sc["rain_end_lap"] and compound != "Intermediate") else 0.0

                lap_time = round(
                    sc["base_lap_s"] + _compound_offset(compound) + fuel_penalty + deg_penalty + pit_penalty + rain_extra + pos_idx * 0.035 + rng.uniform(-0.15, 0.15),
                    3,
                )
                s1_us = int(lap_time * 0.305 * 1_000_000)
                s2_us = int(lap_time * 0.412 * 1_000_000)
                s3_us = int(lap_time * 1_000_000) - s1_us - s2_us

                progress = lap_num / total_laps
                if pos_idx == 0:
                    gap = 0.0
                else:
                    wave = math.sin(progress * math.pi * 2.5 + pos_idx) * 0.9
                    pit_bump = 16.0 if is_pit_in else 0.0
                    gap = max(0.25, round(final_gap * progress + wave + pit_bump, 3))

                is_acc = not (is_pit_in or is_pit_out or lap_num == 1)
                lap_rows.append((sid, dcode, lap_num, lap_time, s1_us, s2_us, s3_us, compound, tyre_age, stint_idx, gap, is_pit_in, is_pit_out, is_acc, False))

        conn.executemany("INSERT INTO laps VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", lap_rows)
        total_laps_inserted += len(lap_rows)

        # Telemetry for top 6 drivers on 3 representative laps
        rep_laps = sorted({15, max(2, total_laps - 6), max(3, total_laps - 2)})
        telem_rows = []
        for d_idx, dcode in enumerate(sc["order"][:6]):
            for lnum in rep_laps:
                for dist_m, spd, thr, brk, gear, drs, t_s in _generate_lap_telemetry(rng, cid, d_idx, lnum, n_points=160):
                    telem_rows.append((sid, dcode, lnum, dist_m, spd, thr, brk, gear, drs, t_s))
        conn.executemany("INSERT INTO telemetry_samples VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", telem_rows)
        total_telemetry_inserted += len(telem_rows)

        da, db = sc["order"][0], sc["order"][2]
        ms_rows = []
        for seg_idx, seg_name, s_dist, e_dist in cfg["micro_sectors"]:
            base_seg = (e_dist - s_dist) / 60.0
            delta = round(rng.choice([-1, 1]) * rng.uniform(0.024, 0.118), 3)
            faster = da if delta > 0 else db
            ms_rows.append((sid, cid, seg_idx, seg_name, float(s_dist), float(e_dist), da, db, round(base_seg, 3), round(base_seg + delta, 3), faster, abs(delta)))
        conn.executemany("INSERT INTO micro_sectors VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", ms_rows)

    conn.close()
    return {
        "circuits": len(CIRCUITS),
        "sessions": len(sessions_cfg),
        "laps": total_laps_inserted,
        "telemetry_samples": total_telemetry_inserted,
    }


if __name__ == "__main__":
    print("Seeded DuckDB:", seed_database(force_reset=True))
