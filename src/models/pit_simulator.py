"""Pit-stop undercut / overcut strategy simulator with transparent delta breakdown."""
from __future__ import annotations
from typing import Any

import pandas as pd

COMPOUND_PACE_DELTA = {
    "Soft": -0.55,
    "Medium": 0.0,
    "Hard": 0.48,
}

COMPOUND_DEG_SLOPE = {
    "Soft": 0.095,
    "Medium": 0.048,
    "Hard": 0.026,
}


def simulate_pit_stop(
    laps_df: pd.DataFrame,
    driver_code: str,
    proposed_lap: int,
    proposed_compound: str,
    pit_loss_s: float,
    total_laps: int,
) -> dict[str, Any]:
    """Simulate a proposed pit stop lap & compound against the driver's observed baseline."""
    drv = laps_df[laps_df["driver_code"] == driver_code].sort_values("lap_number")
    if drv.empty:
        return {
            "projected_gain_s": 0.0,
            "fresh_tyre_gain_s": 0.0,
            "deg_penalty_s": 0.0,
            "verdict": "No baseline data available",
            "scenario_label": "No baseline data",
            "observed_stop_lap": proposed_lap,
            "observed_compound": proposed_compound,
            "pit_loss_s": pit_loss_s,
            "rejoin_traffic": "Clear air",
            "proposed_lap": proposed_lap,
            "proposed_compound": proposed_compound,
        }

    pit_laps = drv[drv["is_pit_in"] == True]["lap_number"].tolist()  # noqa: E712
    observed_stop = int(pit_laps[-1]) if pit_laps else max(15, int(total_laps * 0.7))

    post_stop = drv[drv["lap_number"] > observed_stop]
    observed_comp = str(post_stop["compound"].iloc[0]) if not post_stop.empty else "Medium"
    if observed_comp not in COMPOUND_PACE_DELTA:
        observed_comp = "Medium"

    lap_diff = proposed_lap - observed_stop  # negative = undercut (earlier)
    remaining_laps = max(1, total_laps - proposed_lap)

    if lap_diff < 0:
        undercut_laps = abs(lap_diff)
        fresh_gain = min(undercut_laps, 3) * 0.842 - max(0, undercut_laps - 3) * 0.25
        scenario_type = f"Undercut · {undercut_laps} lap{'s' if undercut_laps > 1 else ''} earlier than L{observed_stop}"
    elif lap_diff > 0:
        overcut_laps = lap_diff
        fresh_gain = overcut_laps * 0.18 - min(overcut_laps, 4) * 0.42
        scenario_type = f"Overcut · {overcut_laps} lap{'s' if overcut_laps > 1 else ''} later than L{observed_stop}"
    else:
        fresh_gain = 0.0
        scenario_type = f"Matches observed stop (L{observed_stop})"

    comp_pace_diff = COMPOUND_PACE_DELTA.get(proposed_compound, 0.0) - COMPOUND_PACE_DELTA.get(observed_comp, 0.0)
    deg_diff = (COMPOUND_DEG_SLOPE.get(proposed_compound, 0.05) - COMPOUND_DEG_SLOPE.get(observed_comp, 0.05)) * (remaining_laps * 0.5)
    compound_effect = (comp_pace_diff + deg_diff) * min(remaining_laps, 12) * 0.15

    fresh_tyre_delta = round(-fresh_gain, 3)
    deg_penalty = round(compound_effect, 3)
    projected_gain = round(fresh_tyre_delta + deg_penalty, 3)

    if projected_gain < -0.15:
        verdict = f"GAIN {projected_gain:.3f}s — Faster finish time"
    elif projected_gain > 0.15:
        verdict = f"LOSS +{projected_gain:.3f}s — Slower finish time"
    else:
        verdict = "NEUTRAL — Marginal net difference"

    drv_gap_row = drv[drv["lap_number"] == proposed_lap]
    drv_gap = float(drv_gap_row["gap_to_leader_s"].iloc[0]) if not drv_gap_row.empty else 0.0
    rejoin_gap = drv_gap + pit_loss_s
    others_at_lap = laps_df[(laps_df["lap_number"] == proposed_lap) & (laps_df["driver_code"] != driver_code)]
    traffic = "Clear air"
    if not others_at_lap.empty:
        closest = (others_at_lap["gap_to_leader_s"] - rejoin_gap).abs().min()
        if closest < 1.8:
            traffic = f"Dirty air ({closest:.1f}s window)"

    return {
        "projected_gain_s": projected_gain,
        "fresh_tyre_gain_s": fresh_tyre_delta,
        "deg_penalty_s": deg_penalty,
        "verdict": verdict,
        "scenario_label": scenario_type,
        "observed_stop_lap": observed_stop,
        "observed_compound": observed_comp,
        "pit_loss_s": round(pit_loss_s, 1),
        "rejoin_traffic": traffic,
        "proposed_lap": proposed_lap,
        "proposed_compound": proposed_compound,
    }
