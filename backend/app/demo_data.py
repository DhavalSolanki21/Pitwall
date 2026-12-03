from .models import Lap


SESSION = {
    "meeting_key": 1219,
    "session_key": 9165,
    "name": "2023 Singapore Grand Prix",
    "location": "Marina Bay Street Circuit",
    "date": "2023-09-17",
    "source": "OpenF1 historical demo fixture",
}


def _laps(driver: str, first_compound: str, base: float, degradation: float) -> list[Lap]:
    result = []
    for lap in range(1, 13):
        result.append(Lap(driver=driver, lap_number=lap, stint=1, compound=first_compound,
                          tyre_age=lap, duration=base + degradation * lap, position=1 if driver == "SAI" else 2))
    for lap in range(13, 24):
        age = lap - 12
        result.append(Lap(driver=driver, lap_number=lap, stint=2, compound="HARD", tyre_age=age,
                          duration=base + 0.45 + 0.07 * age, position=1 if driver == "SAI" else 2,
                          is_pit_out=lap == 13))
    return result


LAPS = _laps("SAI", "MEDIUM", 94.8, 0.16) + _laps("NOR", "MEDIUM", 95.0, 0.09)

