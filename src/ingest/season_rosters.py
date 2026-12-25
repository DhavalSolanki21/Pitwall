"""Historical 2020-2025 F1 constructor car specs, power units, driver lineups & distinct teammate livery colors."""
from __future__ import annotations
from typing import Any

# Distinct Car 1 (primary) vs Car 2 (secondary) livery colors per constructor family
TEAM_PALETTE = {
    "Red Bull Racing": ("#1e40af", "#60a5fa"),
    "Ferrari": ("#e8002d", "#9f1239"),
    "McLaren": ("#ff8000", "#b45309"),
    "Mercedes": ("#00d2be", "#0f766e"),
    "Aston Martin": ("#229971", "#65a30d"),
    "Alpine": ("#0093cc", "#db2777"),
    "Renault": ("#eab308", "#a16207"),
    "Racing Point": ("#ec4899", "#9d174d"),
    "Williams": ("#2563eb", "#0284c7"),
    "RB": ("#4f46e5", "#818cf8"),
    "AlphaTauri": ("#1e293b", "#64748b"),
    "Haas": ("#4b5563", "#9ca3af"),
    "Kick Sauber": ("#16a34a", "#4ade80"),
    "Alfa Romeo": ("#b91c1c", "#f87171"),
}

DRIVER_NAMES = {
    "VER": "Max Verstappen", "PER": "Sergio Perez", "LAW": "Liam Lawson", "TSU": "Yuki Tsunoda",
    "LEC": "Charles Leclerc", "HAM": "Lewis Hamilton", "SAI": "Carlos Sainz", "VET": "Sebastian Vettel",
    "NOR": "Lando Norris", "PIA": "Oscar Piastri", "RIC": "Daniel Ricciardo",
    "RUS": "George Russell", "ANT": "Andrea Kimi Antonelli", "BOT": "Valtteri Bottas",
    "ALO": "Fernando Alonso", "STR": "Lance Stroll",
    "GAS": "Pierre Gasly", "DOO": "Jack Doohan", "OCO": "Esteban Ocon",
    "ALB": "Alexander Albon", "COL": "Franco Colapinto", "SAR": "Logan Sargeant", "LAT": "Nicholas Latifi",
    "HAD": "Isack Hadjar", "KVY": "Daniil Kvyat", "DEV": "Nyck de Vries",
    "HUL": "Nico Hulkenberg", "BEA": "Oliver Bearman", "MAG": "Kevin Magnussen", "MSC": "Mick Schumacher", "GRO": "Romain Grosjean",
    "BOR": "Gabriel Bortoleto", "ZHO": "Zhou Guanyu", "RAI": "Kimi Raikkonen", "GIO": "Antonio Giovinazzi",
}

# (team, chassis, power_unit, weight_kg, top_kph, driver_1, driver_2)
SEASON_ROSTERS: dict[int, dict[str, Any]] = {
    2025: {
        "aero_era": "2025 Ground-Effect (18\" Wheels)",
        "cars": [
            ("McLaren", "MCL39", "Mercedes-AMG M16", 800, 338, "NOR", "PIA"),
            ("Ferrari", "SF-25", "Ferrari 066/15", 800, 340, "LEC", "HAM"),
            ("Red Bull Racing", "RB21", "Honda RBPT RBPTH003", 800, 341, "VER", "LAW"),
            ("Mercedes", "W16", "Mercedes-AMG M16", 800, 336, "RUS", "ANT"),
            ("Aston Martin", "AMR25", "Mercedes-AMG M16", 800, 333, "ALO", "STR"),
            ("Alpine", "A525", "Renault E-Tech RE25", 800, 331, "GAS", "DOO"),
            ("Williams", "FW47", "Mercedes-AMG M16", 800, 337, "ALB", "SAI"),
            ("RB", "VCARB 02", "Honda RBPT RBPTH003", 800, 334, "TSU", "HAD"),
            ("Haas", "VF-25", "Ferrari 066/15", 800, 334, "OCO", "BEA"),
            ("Kick Sauber", "C45", "Ferrari 066/15", 800, 330, "HUL", "BOR"),
        ],
    },
    2024: {
        "aero_era": "2024 Ground-Effect (18\" Wheels)",
        "cars": [
            ("McLaren", "MCL38", "Mercedes-AMG M15", 798, 337, "NOR", "PIA"),
            ("Ferrari", "SF-24", "Ferrari 066/12", 798, 339, "LEC", "SAI"),
            ("Red Bull Racing", "RB20", "Honda RBPT RBPTH002", 798, 341, "VER", "PER"),
            ("Mercedes", "W15", "Mercedes-AMG M15", 798, 335, "HAM", "RUS"),
            ("Aston Martin", "AMR24", "Mercedes-AMG M15", 798, 332, "ALO", "STR"),
            ("Alpine", "A524", "Renault E-Tech RE24", 798, 329, "GAS", "OCO"),
            ("Williams", "FW46", "Mercedes-AMG M15", 798, 336, "ALB", "COL"),
            ("RB", "VCARB 01", "Honda RBPT RBPTH002", 798, 333, "TSU", "LAW"),
            ("Haas", "VF-24", "Ferrari 066/12", 798, 334, "HUL", "MAG"),
            ("Kick Sauber", "C44", "Ferrari 066/12", 798, 328, "BOT", "ZHO"),
        ],
    },
    2023: {
        "aero_era": "2023 Ground-Effect (18\" Wheels)",
        "cars": [
            ("Red Bull Racing", "RB19", "Honda RBPT RBPTH001", 798, 343, "VER", "PER"),
            ("Mercedes", "W14", "Mercedes-AMG M14", 798, 334, "HAM", "RUS"),
            ("Ferrari", "SF-23", "Ferrari 066/10", 798, 340, "LEC", "SAI"),
            ("McLaren", "MCL60", "Mercedes-AMG M14", 798, 335, "NOR", "PIA"),
            ("Aston Martin", "AMR23", "Mercedes-AMG M14", 798, 331, "ALO", "STR"),
            ("Alpine", "A523", "Renault E-Tech RE23", 798, 332, "GAS", "OCO"),
            ("Williams", "FW45", "Mercedes-AMG M14", 798, 339, "ALB", "SAR"),
            ("AlphaTauri", "AT04", "Honda RBPT RBPTH001", 798, 331, "TSU", "RIC"),
            ("Alfa Romeo", "C43", "Ferrari 066/10", 798, 330, "BOT", "ZHO"),
            ("Haas", "VF-23", "Ferrari 066/10", 798, 332, "HUL", "MAG"),
        ],
    },
    2022: {
        "aero_era": "2022 Ground-Effect Reboot (18\")",
        "cars": [
            ("Red Bull Racing", "RB18", "Red Bull Powertrains RBPTH001", 798, 342, "VER", "PER"),
            ("Ferrari", "F1-75", "Ferrari 066/7", 798, 339, "LEC", "SAI"),
            ("Mercedes", "W13", "Mercedes-AMG M13", 798, 331, "RUS", "HAM"),
            ("Alpine", "A522", "Renault E-Tech RE22", 798, 335, "OCO", "ALO"),
            ("McLaren", "MCL36", "Mercedes-AMG M13", 798, 333, "NOR", "RIC"),
            ("Alfa Romeo", "C42", "Ferrari 066/7", 798, 332, "BOT", "ZHO"),
            ("Aston Martin", "AMR22", "Mercedes-AMG M13", 798, 330, "VET", "STR"),
            ("Haas", "VF-22", "Ferrari 066/7", 798, 333, "MAG", "MSC"),
            ("AlphaTauri", "AT03", "Red Bull Powertrains", 798, 331, "GAS", "TSU"),
            ("Williams", "FW44", "Mercedes-AMG M13", 798, 336, "ALB", "LAT"),
        ],
    },
    2021: {
        "aero_era": "2021 High-Downforce (13\" Wheels)",
        "cars": [
            ("Mercedes", "W12", "Mercedes-AMG M12", 752, 336, "HAM", "BOT"),
            ("Red Bull Racing", "RB16B", "Honda RA621H", 752, 337, "VER", "PER"),
            ("Ferrari", "SF21", "Ferrari 065/6", 752, 334, "LEC", "SAI"),
            ("McLaren", "MCL35M", "Mercedes-AMG M12", 752, 335, "NOR", "RIC"),
            ("Alpine", "A521", "Renault E-Tech 20B", 752, 332, "ALO", "OCO"),
            ("AlphaTauri", "AT02", "Honda RA621H", 752, 333, "GAS", "TSU"),
            ("Aston Martin", "AMR21", "Mercedes-AMG M12", 752, 331, "VET", "STR"),
            ("Williams", "FW43B", "Mercedes-AMG M12", 752, 333, "RUS", "LAT"),
            ("Alfa Romeo", "C41", "Ferrari 065/6", 752, 329, "RAI", "GIO"),
            ("Haas", "VF-21", "Ferrari 065/6", 752, 325, "MSC", "MAG"),
        ],
    },
    2020: {
        "aero_era": "2020 DAS / Peak Aero (13\" Wheels)",
        "cars": [
            ("Mercedes", "W11 EQ", "Mercedes-AMG M11", 746, 338, "HAM", "BOT"),
            ("Red Bull Racing", "RB16", "Honda RA620H", 746, 335, "VER", "ALB"),
            ("McLaren", "MCL35", "Renault E-Tech 20", 746, 332, "NOR", "SAI"),
            ("Racing Point", "RP20", "BWT Mercedes M11", 746, 334, "PER", "STR"),
            ("Renault", "R.S.20", "Renault E-Tech 20", 746, 333, "RIC", "OCO"),
            ("Ferrari", "SF1000", "Ferrari 065", 746, 327, "LEC", "VET"),
            ("AlphaTauri", "AT01", "Honda RA620H", 746, 331, "GAS", "KVY"),
            ("Alfa Romeo", "C39", "Ferrari 065", 746, 326, "RAI", "GIO"),
            ("Haas", "VF-20", "Ferrari 065", 746, 325, "MAG", "GRO"),
            ("Williams", "FW43", "Mercedes-AMG M11", 746, 328, "RUS", "LAT"),
        ],
    },
}
