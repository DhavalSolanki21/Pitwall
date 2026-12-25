"""Fuel- and temperature-corrected tyre degradation modeling using SciPy robust regression."""
from __future__ import annotations
from typing import Any

import numpy as np
import pandas as pd
from scipy.stats import siegelslopes

DRY_COMPOUNDS = ("Soft", "Medium", "Hard")


def compute_fuel_corrected_degradation(
    laps_df: pd.DataFrame,
    total_laps: int,
    fuel_burn_s_per_lap: float = 0.035,
    track_temp_c: float = 30.0,
) -> dict[str, Any]:
    """Compute fuel- and track-temp-corrected lap-time loss by tyre age using SciPy siegelslopes."""
    if laps_df.empty:
        return {"scatter": {}, "curves": {}, "pit_window": {"start": 17, "end": 21}}

    clean = laps_df[
        (laps_df["is_accurate"] == True)  # noqa: E712
        & (laps_df["is_deleted"] == False)  # noqa: E712
        & (laps_df["is_pit_in"] == False)  # noqa: E712
        & (laps_df["is_pit_out"] == False)  # noqa: E712
        & (laps_df["compound"].isin(DRY_COMPOUNDS))
    ].copy()

    if clean.empty:
        return {"scatter": {}, "curves": {}, "pit_window": {"start": 17, "end": 21}}

    # Remove linear fuel-weight advantage + normalize for track temperature
    temp_offset = (track_temp_c - 30.0) * 0.0025
    clean["fuel_corrected_s"] = (
        clean["lap_time_s"]
        - (total_laps - clean["lap_number"]) * fuel_burn_s_per_lap
        - temp_offset
    )

    baseline = float(clean["fuel_corrected_s"].quantile(0.05))
    clean["loss_s"] = (clean["fuel_corrected_s"] - baseline).clip(lower=0.05, upper=3.5)

    scatter: dict[str, list[dict[str, float]]] = {}
    curves: dict[str, list[dict[str, float]]] = {}
    ages_grid = np.arange(1, 31, dtype=float)

    for comp in DRY_COMPOUNDS:
        sub = clean[clean["compound"] == comp]
        if sub.empty:
            continue

        grouped = sub.groupby("tyre_age", as_index=False)["loss_s"].median()
        grouped = grouped[grouped["tyre_age"] <= 30]
        scatter[comp] = [
            {"tyre_age": int(r["tyre_age"]), "loss_s": round(float(r["loss_s"]), 3)}
            for _, r in grouped.iterrows()
        ]

        if len(grouped) >= 4:
            x = grouped["tyre_age"].to_numpy(dtype=float)
            y = grouped["loss_s"].to_numpy(dtype=float)
            # Robust linear slope via SciPy Siegel repeated medians (outlier-resistant)
            res = siegelslopes(y, x)
            slope = max(0.015, float(res.slope))
            intercept = max(0.05, float(res.intercept))
            # Blend with quadratic cliff for late-stint thermal drop-off
            quad = np.polyfit(x, y, deg=2)
            quad_term = max(0.0, float(quad[0]))
            y_hat = intercept + slope * ages_grid + quad_term * (ages_grid ** 2) * 0.35
            y_hat = np.maximum.accumulate(np.clip(y_hat, 0.08, 3.4))
        else:
            rate = {"Soft": 0.11, "Medium": 0.055, "Hard": 0.03}.get(comp, 0.05)
            y_hat = np.clip(0.15 + rate * ages_grid, 0.1, 3.4)

        curves[comp] = [
            {"tyre_age": int(age), "loss_s": round(float(val), 3)}
            for age, val in zip(ages_grid, y_hat)
        ]

    pit_start, pit_end = 17, 21
    if "Soft" in curves:
        soft_pts = curves["Soft"]
        above_11 = [p["tyre_age"] for p in soft_pts if p["loss_s"] >= 1.1]
        above_22 = [p["tyre_age"] for p in soft_pts if p["loss_s"] >= 2.2]
        if above_11:
            pit_start = max(10, min(24, above_11[0]))
            pit_end = max(pit_start + 3, min(27, above_22[0] if above_22 else pit_start + 4))

    return {
        "scatter": scatter,
        "curves": curves,
        "pit_window": {"start": pit_start, "end": pit_end},
    }
