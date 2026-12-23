"""Unit tests for tyre degradation and pit-stop strategy models."""
import pytest

from src.db import get_connection
from src.models.degradation import compute_fuel_corrected_degradation
from src.models.pit_simulator import simulate_pit_stop


@pytest.fixture
def british_gp_laps():
    conn = get_connection(read_only=True)
    df = conn.execute(
        "SELECT * FROM laps WHERE session_id = '2024_british_race'"
    ).fetchdf()
    conn.close()
    return df


def test_degradation_curves_are_monotonic(british_gp_laps):
    result = compute_fuel_corrected_degradation(british_gp_laps, total_laps=52)
    assert "Medium" in result["curves"]
    assert "Soft" in result["curves"]
    assert "Hard" in result["curves"]

    for comp, pts in result["curves"].items():
        losses = [p["loss_s"] for p in pts]
        assert len(losses) == 30
        assert all(losses[i] <= losses[i + 1] + 1e-6 for i in range(len(losses) - 1)), f"{comp} not monotonic"

    pw = result["pit_window"]
    assert 10 <= pw["start"] < pw["end"] <= 27


def test_pit_simulator_undercut_vs_baseline(british_gp_laps):
    res_undercut = simulate_pit_stop(
        british_gp_laps,
        driver_code="HAM",
        proposed_lap=37,
        proposed_compound="Soft",
        pit_loss_s=22.4,
        total_laps=52,
    )
    assert res_undercut["observed_stop_lap"] == 38
    assert res_undercut["projected_gain_s"] < 0  # Undercut 1 lap earlier yields negative (faster) finish delta
    assert "Undercut" in res_undercut["scenario_label"]
