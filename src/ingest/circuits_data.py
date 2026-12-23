"""Accurate multi-circuit geometry, corner definitions, and micro-sector layouts."""
from __future__ import annotations
import json
import math
from typing import Any


def _interpolate_closed_loop(waypoints: list[tuple[float, float]], length_m: int, num_points: int = 180) -> list[dict[str, float]]:
    """Resample a closed polygon/spline of (x, y) waypoints into evenly spaced points with dist_m."""
    pts = list(waypoints) + [waypoints[0]]
    seg_lengths = []
    total_raw = 0.0
    for i in range(len(pts) - 1):
        dx = pts[i + 1][0] - pts[i][0]
        dy = pts[i + 1][1] - pts[i][1]
        d = math.hypot(dx, dy)
        seg_lengths.append(d)
        total_raw += d

    cum_raw = [0.0]
    for d in seg_lengths:
        cum_raw.append(cum_raw[-1] + d)

    out: list[dict[str, float]] = []
    for k in range(num_points):
        target_raw = (k / num_points) * total_raw
        # find segment
        idx = 0
        while idx < len(seg_lengths) - 1 and cum_raw[idx + 1] < target_raw:
            idx += 1
        seg_len = seg_lengths[idx] or 1e-6
        t = (target_raw - cum_raw[idx]) / seg_len
        x = pts[idx][0] + t * (pts[idx + 1][0] - pts[idx][0])
        y = pts[idx][1] + t * (pts[idx + 1][1] - pts[idx][1])
        out.append({
            "x": round(x, 2),
            "y": round(y, 2),
            "dist_m": round((k / num_points) * length_m, 1),
        })
    return out


# Normalized 0..1000 x 0..600 coordinate space for crisp SVG rendering
SILVERSTONE_WAYPOINTS = [
    (680, 500),  # S/F Hamilton Straight
    (770, 445),  # Abbey
    (730, 395),  # Farm
    (560, 345),  # Village
    (515, 390),  # The Loop
    (460, 435),  # Aintree
    (310, 425),  # Wellington Straight
    (215, 385),  # Brooklands
    (235, 325),  # Luffield
    (295, 295),  # Woodcote
    (355, 265),  # National Pits
    (220, 195),  # Copse
    (165, 130),  # Maggotts entry
    (255, 95),   # Maggotts
    (360, 125),  # Becketts
    (440, 95),   # Chapel
    (645, 145),  # Hangar Straight
    (755, 195),  # Stowe
    (715, 285),  # Vale
    (625, 395),  # Club entry
    (605, 515),  # Club
]

MONZA_WAYPOINTS = [
    (520, 510),  # S/F Main Straight
    (830, 510),  # Rettifilo entry
    (865, 485),  # Prima Variante
    (820, 440),  # Curva Grande
    (740, 340),  # Curva Grande exit
    (645, 240),  # Variante della Roggia
    (575, 210),  # Roggia exit
    (465, 140),  # Lesmo 1
    (355, 135),  # Lesmo 2
    (285, 195),  # Serraglio
    (245, 275),  # Variante Ascari
    (195, 320),  # Ascari exit
    (165, 440),  # Back straight
    (205, 510),  # Parabolica entry
    (320, 525),  # Parabolica apex
]

SPA_WAYPOINTS = [
    (610, 485),  # S/F
    (735, 520),  # La Source
    (645, 420),  # Eau Rouge
    (575, 360),  # Raidillon
    (430, 235),  # Kemmel Straight
    (315, 140),  # Les Combes
    (245, 165),  # Malmedy
    (195, 245),  # Bruxelles
    (265, 305),  # Speaker's Corner
    (215, 385),  # Pouhon
    (295, 435),  # Fagnes
    (415, 400),  # Stavelot
    (545, 415),  # Blanchimont
    (625, 455),  # Bus Stop Chicane
]

SUZUKA_WAYPOINTS = [
    (525, 470),  # S/F Main Straight
    (775, 455),  # First Curve
    (820, 385),  # Turn 2
    (730, 325),  # S Curves 1
    (685, 275),  # S Curves 2
    (625, 235),  # Dunlop
    (535, 225),  # Degner 1
    (505, 285),  # Degner 2
    (415, 315),  # Hairpin
    (315, 245),  # 200R
    (185, 195),  # Spoon Curve
    (215, 295),  # Back Straight
    (355, 375),  # 130R
    (445, 445),  # Casio Triangle
]

CIRCUITS: dict[str, dict[str, Any]] = {
    "silverstone": {
        "circuit_id": "silverstone",
        "name": "Silverstone Circuit",
        "short_name": "SILVERSTONE",
        "country": "United Kingdom",
        "length_m": 5891,
        "total_laps": 52,
        "pit_loss_s": 22.4,
        "track_temp_c": 21.3,
        "air_temp_c": 16.8,
        "waypoints": SILVERSTONE_WAYPOINTS,
        "corners": [
            (1, "Abbey", 410, 268, "S1"),
            (3, "Village", 1080, 102, "S1"),
            (6, "Brooklands", 1980, 138, "S1"),
            (9, "Copse", 2890, 270, "S2"),
            (11, "Maggotts / Becketts", 3580, 189, "S2"),
            (15, "Stowe", 4680, 185, "S3"),
            (16, "Vale", 5210, 107, "S3"),
            (18, "Club", 5590, 134, "S3"),
        ],
        "micro_sectors": [
            (1, "Abbey / Farm", 0, 950),
            (2, "Village / Loop", 950, 1850),
            (3, "Brooklands / Luffield", 1850, 2650),
            (4, "Copse", 2650, 3300),
            (5, "Maggotts / Becketts", 3300, 4450),
            (6, "Stowe / Club", 4450, 5891),
        ],
    },
    "monza": {
        "circuit_id": "monza",
        "name": "Autodromo Nazionale Monza",
        "short_name": "MONZA",
        "country": "Italy",
        "length_m": 5793,
        "total_laps": 53,
        "pit_loss_s": 23.8,
        "track_temp_c": 42.1,
        "air_temp_c": 28.5,
        "waypoints": MONZA_WAYPOINTS,
        "corners": [
            (1, "Rettifilo", 1120, 74, "S1"),
            (3, "Curva Grande", 1750, 295, "S1"),
            (4, "Roggia", 2520, 108, "S2"),
            (6, "Lesmo 1", 3180, 182, "S2"),
            (7, "Lesmo 2", 3590, 165, "S2"),
            (8, "Ascari", 4420, 178, "S3"),
            (11, "Parabolica", 5240, 194, "S3"),
        ],
        "micro_sectors": [
            (1, "Main Straight / Rettifilo", 0, 1250),
            (2, "Curva Grande", 1250, 2150),
            (3, "Variante della Roggia", 2150, 2850),
            (4, "Lesmo 1 & 2", 2850, 3850),
            (5, "Ascari Chicane", 3850, 4850),
            (6, "Parabolica", 4850, 5793),
        ],
    },
    "spa": {
        "circuit_id": "spa",
        "name": "Circuit de Spa-Francorchamps",
        "short_name": "SPA-FRANCORCHAMPS",
        "country": "Belgium",
        "length_m": 7004,
        "total_laps": 44,
        "pit_loss_s": 21.5,
        "track_temp_c": 24.6,
        "air_temp_c": 18.2,
        "waypoints": SPA_WAYPOINTS,
        "corners": [
            (1, "La Source", 420, 68, "S1"),
            (3, "Eau Rouge / Raidillon", 1150, 298, "S1"),
            (5, "Les Combes", 2480, 134, "S2"),
            (8, "Bruxelles", 3210, 118, "S2"),
            (10, "Pouhon", 4180, 232, "S2"),
            (14, "Stavelot", 5290, 196, "S3"),
            (17, "Blanchimont", 6180, 305, "S3"),
            (18, "Bus Stop", 6680, 76, "S3"),
        ],
        "micro_sectors": [
            (1, "La Source / Eau Rouge", 0, 1350),
            (2, "Kemmel / Les Combes", 1350, 2750),
            (3, "Bruxelles / No Name", 2750, 3750),
            (4, "Pouhon / Fagnes", 3750, 4950),
            (5, "Stavelot / Blanchimont", 4950, 6250),
            (6, "Bus Stop Chicane", 6250, 7004),
        ],
    },
    "suzuka": {
        "circuit_id": "suzuka",
        "name": "Suzuka International Racing Course",
        "short_name": "SUZUKA",
        "country": "Japan",
        "length_m": 5807,
        "total_laps": 53,
        "pit_loss_s": 22.9,
        "track_temp_c": 31.4,
        "air_temp_c": 21.0,
        "waypoints": SUZUKA_WAYPOINTS,
        "corners": [
            (1, "First Curve", 680, 215, "S1"),
            (3, "S Curves", 1340, 178, "S1"),
            (7, "Dunlop", 1980, 224, "S1"),
            (8, "Degner 1 & 2", 2480, 138, "S2"),
            (11, "Hairpin", 3080, 78, "S2"),
            (13, "Spoon Curve", 4080, 162, "S2"),
            (15, "130R", 5020, 294, "S3"),
            (16, "Casio Triangle", 5480, 88, "S3"),
        ],
        "micro_sectors": [
            (1, "First Curve / Esses", 0, 1550),
            (2, "Dunlop / Degner", 1550, 2650),
            (3, "Hairpin", 2650, 3450),
            (4, "Spoon Curve", 3450, 4450),
            (5, "Back Straight / 130R", 4450, 5250),
            (6, "Casio Triangle", 5250, 5807),
        ],
    },
}


def get_circuit_svg_json(circuit_id: str) -> str:
    cfg = CIRCUITS[circuit_id]
    pts = _interpolate_closed_loop(cfg["waypoints"], cfg["length_m"], num_points=180)
    return json.dumps(pts)
