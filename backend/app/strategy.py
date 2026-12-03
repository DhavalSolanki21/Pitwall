from collections import defaultdict
from statistics import mean
from .models import Lap, StrategyVerdict


PIT_LOSS_SECONDS = 20.0


def valid_racing_laps(laps: list[Lap]) -> list[Lap]:
    """Exclude pit-out laps; their slow time does not represent tyre pace."""
    return [lap for lap in laps if not lap.is_pit_out]


def degradation_seconds_per_lap(laps: list[Lap]) -> float:
    valid = valid_racing_laps(laps)
    if len(valid) < 3:
        return 0.0
    ages = [lap.tyre_age for lap in valid]
    times = [lap.duration for lap in valid]
    age_mean, time_mean = mean(ages), mean(times)
    denominator = sum((age - age_mean) ** 2 for age in ages)
    return 0.0 if denominator == 0 else sum(
        (age - age_mean) * (time - time_mean) for age, time in zip(ages, times)
    ) / denominator


def build_strategy_verdict(laps: list[Lap], driver: str) -> StrategyVerdict:
    driver_laps = sorted((lap for lap in laps if lap.driver == driver), key=lambda lap: lap.lap_number)
    stints: dict[int, list[Lap]] = defaultdict(list)
    for lap in driver_laps:
        stints[lap.stint].append(lap)
    if len(stints) < 2:
        raise ValueError(f"No pit-stop strategy is available for {driver}")

    first_stint = stints[min(stints)]
    actual_pit_lap = max(lap.lap_number for lap in first_stint)
    deg = max(0.0, degradation_seconds_per_lap(first_stint))
    # Earlier stops are only valuable when degradation outweighs warm-up and traffic costs.
    recommended_pit_lap = actual_pit_lap - 1 if deg >= 0.13 else actual_pit_lap
    estimated_delta = round((actual_pit_lap - recommended_pit_lap) * max(deg - 0.05, 0), 2)
    classification = "favorable" if estimated_delta >= 0.12 else "neutral"
    return StrategyVerdict(
        driver=driver,
        actual_pit_lap=actual_pit_lap,
        recommended_pit_lap=recommended_pit_lap,
        estimated_delta_seconds=estimated_delta,
        classification=classification,
        confidence="medium" if len(first_stint) >= 6 else "low",
        rationale=(
            f"First-stint degradation is {deg:.3f}s/lap after excluding pit-out laps. "
            "Recommendation is a transparent tyre-age pace comparison; it does not model safety cars."
        ),
    )

