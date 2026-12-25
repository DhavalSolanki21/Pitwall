"""Explainable Pit-stop undercut / overcut strategy simulator."""
from __future__ import annotations
from typing import Any

import pandas as pd


COMPOUND_PACE_DELTA = {
    "Soft": -0.54,
    "Medium": 0.0,
    "Hard": 0.46,
}

COMPOUND_DEG_SLOPE = {
    "Soft": 0.092,
    "Medium": 0.047,
    "Hard": 0.025,
}


def simulate_pit_stop(
    laps_df: pd.DataFrame,
    driver_code: str,
    proposed_lap: int,
    proposed_compound: str,
    pit_loss_s: float,
    total_laps: int,
) -> dict[str, Any]:
    """Simulate a proposed pit stop with full component breakdown & lap-by-lap crossover curve."""
    drv = laps_df[laps_df["driver_code"] == driver_code].sort_values("lap_number")
    if drv.empty:
        return {
            "projected_gain_s": 0.0,
            "verdict": "NO DATA",
            "scenario_label": "No baseline data",
            "observed_stop_lap": proposed_lap,
            "observed_compound": proposed_compound,
            "pit_loss_s": pit_loss_s,
            "rejoin_traffic": "Clear air",
            "proposed_lap": proposed_lap,
            "proposed_compound": proposed_compound,
            "breakdown": {"fresh_tyre_gain_s": 0.0, "deg_penalty_s": 0.0, "traffic_penalty_s": 0.0},
            "lap_by_lap_delta": [],
        }

    pit_laps = drv[drv["is_pit_in"] == True]["lap_number"].tolist()  # noqa: E712
    observed_stop = int(pit_laps[-1]) if pit_laps else max(15, int(total_laps * 0.68))

    post_stop = drv[drv["lap_number"] > observed_stop]
    observed_comp = str(post_stop["compound"].iloc[0]) if not post_stop.empty else "Medium"
    if observed_comp not in COMPOUND_PACE_DELTA:
        observed_comp = "Medium"

    lap_diff = proposed_lap - observed_stop  # negative = earlier (undercut)
    remaining_laps = max(1, total_laps - proposed_lap)

    # 1. Out-lap & Fresh Tyre Pace Effect (negative = faster finish time)
    if lap_diff < 0:
        undercut_laps = abs(lap_diff)
        fresh_tyre_gain_s = round(-(min(undercut_laps, 4) * 0.78 - max(0, undercut_laps - 4) * 0.18), 3)
        scenario_type = f"Undercut · {undercut_laps} lap{'s' if undercut_laps > 1 else ''} earlier than L{observed_stop}"
    elif lap_diff > 0:
        overcut_laps = lap_diff
        fresh_tyre_gain_s = round(min(overcut_laps, 5) * 0.34, 3)
        scenario_type = f"Overcut · {overcut_laps} lap{'s' if overcut_laps > 1 else ''} later than L{observed_stop}"
    else:
        fresh_tyre_gain_s = 0.0
        scenario_type = f"Baseline stop lap (L{observed_stop})"

    # 2. Compound Pace + Cumulative End-of-Stint Degradation Delta over remaining stint
    prop_rem = max(1, total_laps - proposed_lap)
    obs_rem = max(1, total_laps - observed_stop)

    # Integrate compound pace offset + cumulative linear/cliff wear over remaining laps
    prop_stint_cost = sum(
        COMPOUND_PACE_DELTA.get(proposed_compound, 0.0) + COMPOUND_DEG_SLOPE.get(proposed_compound, 0.047) * (age ** 1.15)
        for age in range(1, prop_rem + 1)
    ) * 0.08
    obs_stint_cost = sum(
        COMPOUND_PACE_DELTA.get(observed_comp, 0.0) + COMPOUND_DEG_SLOPE.get(observed_comp, 0.047) * (age ** 1.15)
        for age in range(1, obs_rem + 1)
    ) * 0.08
    deg_penalty_s = round(prop_stint_cost - obs_stint_cost, 3)

    # 3. Rejoin Traffic Check
    drv_gap_row = drv[drv["lap_number"] == proposed_lap]
    drv_gap = float(drv_gap_row["gap_to_leader_s"].iloc[0]) if not drv_gap_row.empty else 0.0
    rejoin_gap = drv_gap + pit_loss_s
    others = laps_df[(laps_df["lap_number"] == proposed_lap) & (laps_df["driver_code"] != driver_code)]
    traffic = "Clear air (+3.0s window)"
    traffic_penalty_s = 0.0
    if not others.empty:
        diffs = (others["gap_to_leader_s"] - rejoin_gap).abs()
        min_idx = diffs.idxmin()
        closest_gap = float(diffs.loc[min_idx])
        car_near = str(others.loc[min_idx, "driver_code"])
        if closest_gap < 1.8:
            traffic_penalty_s = round((1.8 - closest_gap) * 0.65, 3)
            traffic = f"Dirty air behind {car_near} ({closest_gap:.1f}s)"
        else:
            traffic = f"Clear air ({closest_gap:.1f}s to {car_near})"

    net_gain_s = round(fresh_tyre_gain_s + deg_penalty_s + traffic_penalty_s, 3)
    verdict = "UNDERCUT GAIN" if net_gain_s < -0.15 else ("SLOWER STRATEGY" if net_gain_s > 0.15 else "NEUTRAL")

    # 4. Build Lap-by-Lap Cumulative Delta Sparkline from window start to finish
    start_w = max(1, min(proposed_lap, observed_stop) - 2)
    lap_curve = []
    cum_delta = 0.0
    for lnum in range(start_w, total_laps + 1):
        step = 0.0
        if lnum == proposed_lap:
            step += pit_loss_s
        if lnum == observed_stop:
            step -= pit_loss_s
        if lnum > proposed_lap and lnum <= observed_stop:
            step += fresh_tyre_gain_s / max(1, abs(observed_stop - proposed_lap))
        elif lnum > max(proposed_lap, observed_stop):
            rem = max(1, total_laps - max(proposed_lap, observed_stop))
            step += (deg_penalty_s + traffic_penalty_s) / rem
        cum_delta = round(cum_delta + step, 3)
        lap_curve.append({"lap": lnum, "delta_s": cum_delta})

    return {
        "projected_gain_s": net_gain_s,
        "verdict": verdict,
        "scenario_label": scenario_type,
        "observed_stop_lap": observed_stop,
        "observed_compound": observed_comp,
        "pit_loss_s": round(pit_loss_s, 1),
        "rejoin_traffic": traffic,
        "proposed_lap": proposed_lap,
        "proposed_compound": proposed_compound,
        "breakdown": {
            "fresh_tyre_gain_s": fresh_tyre_gain_s,
            "deg_penalty_s": deg_penalty_s,
            "traffic_penalty_s": traffic_penalty_s,
        },
        "lap_by_lap_delta": lap_curve,
    }
