"""Accurate multi-circuit geometry, corner definitions, and micro-sector layouts."""
from __future__ import annotations
import json
import math
from typing import Any

from src.ingest.extract_tracks import ASSETS_CIRCUITS_DIR, extract_loop_from_png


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

MONACO_WAYPOINTS = [
    (340, 470), (410, 340), (470, 210), (580, 160), (670, 190),
    (730, 240), (790, 230), (820, 290), (720, 330), (560, 360),
    (480, 410), (440, 460), (390, 490),
]

SINGAPORE_WAYPOINTS = [
    (420, 490), (260, 460), (190, 360), (240, 230), (360, 170),
    (510, 190), (650, 160), (780, 210), (810, 330), (720, 430),
    (590, 450), (510, 495),
]

BRAZIL_WAYPOINTS = [
    (380, 500), (220, 420), (180, 290), (260, 180), (420, 150),
    (580, 180), (680, 260), (620, 340), (470, 350), (430, 420),
    (540, 470), (480, 515),
]

AUSTRIA_WAYPOINTS = [
    (320, 480), (680, 470), (780, 340), (740, 170), (560, 140),
    (420, 220), (280, 250), (210, 340), (250, 440),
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
    "monaco": {
        "circuit_id": "monaco",
        "name": "Circuit de Monaco",
        "short_name": "MONACO",
        "country": "Monaco",
        "length_m": 3337,
        "total_laps": 78,
        "pit_loss_s": 19.4,
        "track_temp_c": 38.2,
        "air_temp_c": 24.1,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Sainte Devote", 210, 108, "S1"),
            (3, "Massenet", 780, 146, "S1"),
            (6, "Fairmont Hairpin", 1280, 48, "S2"),
            (10, "Nouvelle Chicane", 1980, 74, "S2"),
            (12, "Tabac", 2420, 168, "S3"),
            (15, "Rascasse", 2950, 62, "S3"),
        ],
        "micro_sectors": [
            (1, "Sainte Devote / Beau Rivage", 0, 650),
            (2, "Casino / Mirabeau", 650, 1250),
            (3, "Fairmont Hairpin / Tunnel", 1250, 1950),
            (4, "Nouvelle Chicane", 1950, 2400),
            (5, "Swimming Pool", 2400, 2900),
            (6, "Rascasse / Noghes", 2900, 3337),
        ],
    },
    "singapore": {
        "circuit_id": "singapore",
        "name": "Marina Bay Street Circuit",
        "short_name": "MARINA BAY",
        "country": "Singapore",
        "length_m": 4940,
        "total_laps": 62,
        "pit_loss_s": 28.6,
        "track_temp_c": 34.5,
        "air_temp_c": 29.8,
        "waypoints": SINGAPORE_WAYPOINTS,
        "corners": [
            (1, "Sheares", 420, 112, "S1"),
            (5, "Raffles Blvd", 1320, 136, "S1"),
            (7, "Memorial", 1840, 96, "S2"),
            (10, "Singapore Sling", 2620, 118, "S2"),
            (14, "Esplanade", 3580, 84, "S3"),
            (18, "Marina Bay", 4420, 124, "S3"),
        ],
        "micro_sectors": [
            (1, "Sheares / T1-T3", 0, 900),
            (2, "Raffles Boulevard", 900, 1750),
            (3, "Memorial / Nicoll", 1750, 2600),
            (4, "Anderson Bridge", 2600, 3500),
            (5, "Esplanade / Helix", 3500, 4300),
            (6, "Final Corners", 4300, 4940),
        ],
    },
    "brazil": {
        "circuit_id": "brazil",
        "name": "Autódromo José Carlos Pace",
        "short_name": "INTERLAGOS",
        "country": "Brazil",
        "length_m": 4309,
        "total_laps": 71,
        "pit_loss_s": 20.8,
        "track_temp_c": 36.7,
        "air_temp_c": 23.4,
        "waypoints": BRAZIL_WAYPOINTS,
        "corners": [
            (1, "Senna S", 410, 114, "S1"),
            (4, "Descida do Lago", 1420, 158, "S2"),
            (6, "Ferradura", 2050, 194, "S2"),
            (8, "Laranjinha", 2520, 112, "S2"),
            (10, "Bico de Pato", 3080, 84, "S3"),
            (12, "Junção", 3520, 108, "S3"),
        ],
        "micro_sectors": [
            (1, "Senna S / Curva do Sol", 0, 950),
            (2, "Reta Oposta", 950, 1650),
            (3, "Ferradura", 1650, 2350),
            (4, "Laranjinha / Pinheirinho", 2350, 3050),
            (5, "Bico de Pato / Mergulho", 3050, 3650),
            (6, "Junção / Subida dos Boxes", 3650, 4309),
        ],
    },
    "austria": {
        "circuit_id": "austria",
        "name": "Red Bull Ring",
        "short_name": "SPIELBERG",
        "country": "Austria",
        "length_m": 4318,
        "total_laps": 71,
        "pit_loss_s": 20.2,
        "track_temp_c": 44.1,
        "air_temp_c": 27.2,
        "waypoints": AUSTRIA_WAYPOINTS,
        "corners": [
            (1, "Niki Lauda Kurve", 380, 128, "S1"),
            (3, "Remus", 1320, 72, "S1"),
            (4, "Schlossgold", 2140, 104, "S2"),
            (6, "Rauch", 2820, 196, "S2"),
            (9, "Rindt", 3680, 184, "S3"),
            (10, "Red Bull Mobile", 3980, 152, "S3"),
        ],
        "micro_sectors": [
            (1, "T1 Niki Lauda", 0, 850),
            (2, "Remus Uphill", 850, 1650),
            (3, "Schlossgold", 1650, 2400),
            (4, "Rauch / Infield", 2400, 3150),
            (5, "Rindt", 3150, 3780),
            (6, "Final Corner", 3780, 4318),
        ],
    },
    "bahrain": {
        "circuit_id": "bahrain",
        "name": "Bahrain International Circuit",
        "short_name": "SAKHIR",
        "country": "Bahrain",
        "length_m": 5412,
        "total_laps": 57,
        "pit_loss_s": 22.8,
        "track_temp_c": 29.5,
        "air_temp_c": 21.4,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1", 720, 74, "S1"),
            (4, "Turn 4", 1620, 128, "S1"),
            (8, "Turn 8 Hairpin", 2680, 82, "S2"),
            (10, "Turn 10", 3180, 68, "S2"),
            (11, "Turn 11", 3780, 174, "S3"),
            (14, "Turn 14", 4680, 146, "S3"),
        ],
        "micro_sectors": [
            (1, "T1-T3 Complex", 0, 1100),
            (2, "T4-T7 Esses", 1100, 2100),
            (3, "T8-T10 Hairpins", 2100, 3300),
            (4, "Back Straight / T11", 3300, 4000),
            (5, "T12-T13", 4000, 4650),
            (6, "T14-T15", 4650, 5412),
        ],
    },
    "baku": {
        "circuit_id": "baku",
        "name": "Baku City Circuit",
        "short_name": "BAKU",
        "country": "Azerbaijan",
        "length_m": 6003,
        "total_laps": 51,
        "pit_loss_s": 20.6,
        "track_temp_c": 37.2,
        "air_temp_c": 25.0,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1", 580, 96, "S1"),
            (3, "Turn 3", 1420, 108, "S1"),
            (8, "Castle Section", 2580, 74, "S2"),
            (12, "Turn 12", 3420, 142, "S2"),
            (15, "Turn 15", 4120, 104, "S3"),
            (16, "Turn 16", 4580, 134, "S3"),
        ],
        "micro_sectors": [
            (1, "T1-T2 Boulevard", 0, 1100),
            (2, "T3-T7 Old Town", 1100, 2300),
            (3, "Castle Section", 2300, 3200),
            (4, "T12-T15", 3200, 4200),
            (5, "T16-T19 Flat", 4200, 5200),
            (6, "Main Straight", 5200, 6003),
        ],
    },
    "usa": {
        "circuit_id": "usa",
        "name": "Circuit of the Americas",
        "short_name": "AUSTIN",
        "country": "United States",
        "length_m": 5513,
        "total_laps": 56,
        "pit_loss_s": 21.4,
        "track_temp_c": 39.8,
        "air_temp_c": 26.7,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Big Red", 460, 88, "S1"),
            (3, "Esses", 1180, 215, "S1"),
            (11, "Hairpin T11", 2320, 72, "S2"),
            (12, "Back Straight T12", 3480, 86, "S2"),
            (15, "Stadium T15", 4120, 112, "S3"),
            (17, "Triple Apex", 4680, 204, "S3"),
        ],
        "micro_sectors": [
            (1, "T1 Uphill / Esses", 0, 1450),
            (2, "T6-T10 Snake", 1450, 2250),
            (3, "Back Straight", 2250, 3450),
            (4, "T12-T15 Stadium", 3450, 4300),
            (5, "T16-T18 Sweeper", 4300, 4950),
            (6, "T19-T20", 4950, 5513),
        ],
    },
    "abudhabi": {
        "circuit_id": "abudhabi",
        "name": "Yas Marina Circuit",
        "short_name": "YAS MARINA",
        "country": "UAE",
        "length_m": 5281,
        "total_laps": 58,
        "pit_loss_s": 21.9,
        "track_temp_c": 31.0,
        "air_temp_c": 25.4,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1", 420, 144, "S1"),
            (5, "Turn 5 Hairpin", 1320, 68, "S1"),
            (6, "Chicane T6-T7", 2520, 82, "S2"),
            (9, "Mars Corner", 3480, 186, "S2"),
            (12, "Hotel Section", 4220, 108, "S3"),
            (16, "Final Turn", 4920, 154, "S3"),
        ],
        "micro_sectors": [
            (1, "T1-T4", 0, 1100),
            (2, "T5 Hairpin / Straight", 1100, 2350),
            (3, "T6-T8", 2350, 3250),
            (4, "Mars Sweeper", 3250, 3950),
            (5, "Hotel Marina", 3950, 4650),
            (6, "Final Corner", 4650, 5281),
        ],
    },
    "australia": {
        "circuit_id": "australia",
        "name": "Albert Park Circuit",
        "short_name": "MELBOURNE",
        "country": "Australia",
        "length_m": 5278,
        "total_laps": 58,
        "pit_loss_s": 21.2,
        "track_temp_c": 32.0,
        "air_temp_c": 22.5,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Jones", 420, 146, "S1"),
            (3, "Brabham", 1180, 92, "S1"),
            (6, "Ascari", 2140, 174, "S2"),
            (9, "Lakeside Chicane", 3220, 212, "S2"),
            (11, "Waite", 4080, 134, "S3"),
            (13, "Prost", 4720, 118, "S3"),
        ],
        "micro_sectors": [(1, "T1-T5", 0, 1800), (2, "Lakeside", 1800, 3500), (3, "Final Sector", 3500, 5278)],
    },
    "saudi": {
        "circuit_id": "saudi",
        "name": "Jeddah Corniche Circuit",
        "short_name": "JEDDAH",
        "country": "Saudi Arabia",
        "length_m": 6174,
        "total_laps": 50,
        "pit_loss_s": 20.5,
        "track_temp_c": 33.0,
        "air_temp_c": 26.8,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1-2 Chicane", 540, 118, "S1"),
            (4, "Esses T4-T10", 1480, 224, "S1"),
            (13, "Hairpin T13", 2860, 152, "S2"),
            (16, "Fast Sweeper", 3840, 256, "S2"),
            (22, "Chicane T22-T23", 4920, 218, "S3"),
            (27, "Final Hairpin", 5760, 88, "S3"),
        ],
        "micro_sectors": [(1, "S1 High Speed", 0, 2100), (2, "S2 Hairpin", 2100, 4200), (3, "S3 Back Straight", 4200, 6174)],
    },
    "china": {
        "circuit_id": "china",
        "name": "Shanghai International Circuit",
        "short_name": "SHANGHAI",
        "country": "China",
        "length_m": 5451,
        "total_laps": 56,
        "pit_loss_s": 22.7,
        "track_temp_c": 29.4,
        "air_temp_c": 20.1,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Snail T1-T3", 580, 96, "S1"),
            (6, "Turn 6 Hairpin", 1620, 88, "S1"),
            (9, "Turn 9-10", 2540, 156, "S2"),
            (11, "Turn 11-12", 3280, 114, "S2"),
            (14, "Back Straight Hairpin", 4580, 68, "S3"),
            (16, "Final Corner", 5140, 148, "S3"),
        ],
        "micro_sectors": [(1, "Snail Complex", 0, 1900), (2, "Midfield", 1900, 3800), (3, "Back Straight", 3800, 5451)],
    },
    "miami": {
        "circuit_id": "miami",
        "name": "Miami International Autodrome",
        "short_name": "MIAMI",
        "country": "United States",
        "length_m": 5412,
        "total_laps": 57,
        "pit_loss_s": 21.6,
        "track_temp_c": 46.2,
        "air_temp_c": 29.5,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1", 460, 128, "S1"),
            (4, "Fast Sweepers", 1420, 212, "S1"),
            (11, "Marina Section", 2680, 116, "S2"),
            (14, "Tight Chicane", 3320, 74, "S2"),
            (17, "Back Straight Hairpin", 4560, 72, "S3"),
            (19, "Final Sweeper", 5080, 218, "S3"),
        ],
        "micro_sectors": [(1, "T1-T8", 0, 1900), (2, "Marina", 1900, 3700), (3, "T17 Straight", 3700, 5412)],
    },
    "imola": {
        "circuit_id": "imola",
        "name": "Autodromo Enzo e Dino Ferrari",
        "short_name": "IMOLA",
        "country": "Italy",
        "length_m": 4909,
        "total_laps": 63,
        "pit_loss_s": 26.8,
        "track_temp_c": 37.5,
        "air_temp_c": 23.0,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (2, "Tamburello", 780, 152, "S1"),
            (5, "Villeneuve", 1360, 134, "S1"),
            (7, "Tosa Hairpin", 1840, 86, "S1"),
            (9, "Piratella", 2520, 196, "S2"),
            (11, "Acque Minerali", 3140, 126, "S2"),
            (14, "Variante Alta", 3860, 118, "S3"),
        ],
        "micro_sectors": [(1, "Tamburello / Tosa", 0, 1850), (2, "Acque Minerali", 1850, 3450), (3, "Rivazza", 3450, 4909)],
    },
    "canada": {
        "circuit_id": "canada",
        "name": "Circuit Gilles Villeneuve",
        "short_name": "MONTREAL",
        "country": "Canada",
        "length_m": 4361,
        "total_laps": 70,
        "pit_loss_s": 19.8,
        "track_temp_c": 31.2,
        "air_temp_c": 21.8,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Senna Corner", 380, 102, "S1"),
            (3, "Turn 3-4 Chicane", 960, 118, "S1"),
            (6, "Turn 6-7", 1740, 112, "S2"),
            (8, "Turn 8-9 Chicane", 2320, 126, "S2"),
            (10, "L'Epingle Hairpin", 3080, 66, "S2"),
            (13, "Wall of Champions", 4020, 132, "S3"),
        ],
        "micro_sectors": [(1, "T1-T5", 0, 1450), (2, "Hairpin Entry", 1450, 3100), (3, "Casino Straight", 3100, 4361)],
    },
    "barcelona": {
        "circuit_id": "barcelona",
        "name": "Circuit de Barcelona-Catalunya",
        "short_name": "BARCELONA",
        "country": "Spain",
        "length_m": 4657,
        "total_laps": 66,
        "pit_loss_s": 22.1,
        "track_temp_c": 41.8,
        "air_temp_c": 26.4,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Elf T1-T2", 680, 122, "S1"),
            (3, "Renault", 1240, 232, "S1"),
            (5, "Repsol", 1980, 96, "S2"),
            (7, "Wurth", 2540, 138, "S2"),
            (9, "Campsa", 3080, 214, "S2"),
            (10, "La Caixa", 3640, 86, "S3"),
        ],
        "micro_sectors": [(1, "T1-T4", 0, 1600), (2, "Campsa", 1600, 3200), (3, "Stadium", 3200, 4657)],
    },
    "hungary": {
        "circuit_id": "hungary",
        "name": "Hungaroring",
        "short_name": "BUDAPEST",
        "country": "Hungary",
        "length_m": 4381,
        "total_laps": 70,
        "pit_loss_s": 21.0,
        "track_temp_c": 45.4,
        "air_temp_c": 28.9,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1 Hairpin", 540, 86, "S1"),
            (2, "Turn 2-3", 1120, 124, "S1"),
            (4, "Mansell T4", 1680, 208, "S2"),
            (6, "Chicane T6-T7", 2380, 94, "S2"),
            (11, "Turn 11", 3340, 198, "S3"),
            (14, "Final Hairpin", 4040, 112, "S3"),
        ],
        "micro_sectors": [(1, "T1-T3", 0, 1500), (2, "Chicane / Infield", 1500, 3100), (3, "Final Sector", 3100, 4381)],
    },
    "netherland": {
        "circuit_id": "netherland",
        "name": "Circuit Zandvoort",
        "short_name": "ZANDVOORT",
        "country": "Netherlands",
        "length_m": 4259,
        "total_laps": 72,
        "pit_loss_s": 21.3,
        "track_temp_c": 28.6,
        "air_temp_c": 19.4,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Tarzanbocht", 480, 88, "S1"),
            (3, "Hugenholtz", 980, 118, "S1"),
            (7, "Scheivlak", 2140, 226, "S2"),
            (9, "Mastersbocht", 2740, 114, "S2"),
            (11, "Hans Ernst", 3280, 96, "S3"),
            (14, "Arie Luyendyk", 3920, 268, "S3"),
        ],
        "micro_sectors": [(1, "Tarzan / Banking", 0, 1500), (2, "Scheivlak Dunes", 1500, 3000), (3, "Banked T14", 3000, 4259)],
    },
    "mexico": {
        "circuit_id": "mexico",
        "name": "Autódromo Hermanos Rodríguez",
        "short_name": "MEXICO CITY",
        "country": "Mexico",
        "length_m": 4304,
        "total_laps": 71,
        "pit_loss_s": 22.0,
        "track_temp_c": 43.2,
        "air_temp_c": 23.8,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1-3 Complex", 840, 92, "S1"),
            (4, "Turn 4-6", 1680, 108, "S1"),
            (7, "Esses T7-T11", 2540, 186, "S2"),
            (12, "Foro Sol Entry", 3380, 84, "S3"),
            (14, "Foro Sol Stadium", 3680, 76, "S3"),
            (17, "Peraltada", 4020, 168, "S3"),
        ],
        "micro_sectors": [(1, "Main Straight / T1", 0, 1550), (2, "High-Speed Esses", 1550, 3100), (3, "Foro Sol", 3100, 4304)],
    },
    "lasvegas": {
        "circuit_id": "lasvegas",
        "name": "Las Vegas Strip Circuit",
        "short_name": "LAS VEGAS",
        "country": "United States",
        "length_m": 6201,
        "total_laps": 50,
        "pit_loss_s": 20.9,
        "track_temp_c": 17.5,
        "air_temp_c": 14.2,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1 Hairpin", 480, 88, "S1"),
            (4, "Koval Lane", 1360, 134, "S1"),
            (7, "Sphere Winding", 2140, 118, "S2"),
            (12, "Sands Ave", 3120, 112, "S2"),
            (14, "The Strip Chicane", 4980, 92, "S3"),
            (17, "Final Sweeper", 5740, 242, "S3"),
        ],
        "micro_sectors": [(1, "T1-T5", 0, 1900), (2, "Sphere Complex", 1900, 3600), (3, "Las Vegas Blvd", 3600, 6201)],
    },
    "qatar": {
        "circuit_id": "qatar",
        "name": "Lusail International Circuit",
        "short_name": "LUSAIL",
        "country": "Qatar",
        "length_m": 5419,
        "total_laps": 57,
        "pit_loss_s": 23.4,
        "track_temp_c": 27.8,
        "air_temp_c": 22.9,
        "waypoints": MONACO_WAYPOINTS,
        "corners": [
            (1, "Turn 1", 760, 128, "S1"),
            (4, "Turn 4-5", 1580, 152, "S1"),
            (6, "Hairpin T6", 2240, 94, "S2"),
            (10, "Triple Right Entry", 3420, 238, "S2"),
            (12, "High-G Triple", 4020, 244, "S3"),
            (16, "Final Corner", 5020, 146, "S3"),
        ],
        "micro_sectors": [(1, "T1-T5", 0, 1850), (2, "Infield Hairpins", 1850, 3400), (3, "Triple Right", 3400, 5419)],
    },
}


def get_circuit_svg_json(circuit_id: str) -> str:
    cfg = CIRCUITS[circuit_id]
    png_path = ASSETS_CIRCUITS_DIR / f"{circuit_id}.png"
    if png_path.exists():
        pts = extract_loop_from_png(png_path, cfg["length_m"], num_points=200)
    else:
        pts = _interpolate_closed_loop(cfg["waypoints"], cfg["length_m"], num_points=200)
    return json.dumps(pts)
