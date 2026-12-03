# Strategy methodology

The first version deliberately favors explainability over a predictive black box.

1. Split a driver's laps into stints.
2. Exclude pit-out laps, as their elapsed time is not representative of tyre pace.
3. Fit a simple linear slope between tyre age and lap duration for a stint.
4. Flag a one-lap-earlier pit window only when degradation is at least 0.13 seconds per lap.
5. Report the time impact as a transparent difference, and label confidence from available lap count.

This is a portfolio baseline, not a claim that it can replace professional race strategy systems. It intentionally does not simulate traffic, safety cars, weather changes, or proprietary telemetry.

