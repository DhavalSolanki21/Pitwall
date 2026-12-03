from app.demo_data import LAPS
from app.strategy import build_strategy_verdict, degradation_seconds_per_lap, valid_racing_laps


def test_pit_out_laps_are_excluded():
    assert len(valid_racing_laps(LAPS)) == len(LAPS) - 2


def test_degradation_detects_faster_decay():
    sainz = [lap for lap in LAPS if lap.driver == "SAI" and lap.stint == 1]
    norris = [lap for lap in LAPS if lap.driver == "NOR" and lap.stint == 1]
    assert degradation_seconds_per_lap(sainz) > degradation_seconds_per_lap(norris)


def test_strategy_recommendation_is_explainable():
    verdict = build_strategy_verdict(LAPS, "SAI")
    assert verdict.recommended_pit_lap < verdict.actual_pit_lap
    assert "excluding pit-out" in verdict.rationale
