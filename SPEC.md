# PitwallPRO — `pitwall.sql` v2.0 (*The Paddock Edition*) (`SPEC.md`)

## 1. Overview & Architecture
**pitwall.sql — The Paddock Edition (v2.0)** upgrades PitwallPRO with:
- **Dual-Database Support (`src/db.py`)**: Embedded **DuckDB** (`data/pitwall.duckdb`) by default, or **PostgreSQL** when `DATABASE_URL` is configured via `psycopg`.
- **Multi-Season Historical Data (2022–2025)**: **12 iconic circuits** across **4 seasons (2022, 2023, 2024, 2025)** with **all 20 F1 drivers**, **official F1 team colors** (`Color.png`), exact race-specific lap times, full 20-car race control logs, and distance-aligned telemetry.
- **Real Circuit Geometry Extraction (`src/ingest/extract_tracks.py`)**: Traces closed-loop `(x, y, dist_m)` centerlines directly from the user-provided high-res circuit PNGs in `F1 Telemetry Case Study and Design System (Concept) (Community) (1)/` so every SVG track map matches the exact provided circuit silhouette.
- **Live FastF1 Ingestion (`src/ingest/fastf1_loader.py`)**: Full FastF1 importer supporting `laps`, `telemetry_samples` (`car_data` + `pos_data`), `session_drivers`, `race_control_events`, `weather`, and `micro_sectors`.

## 2. Official F1 Team & Compound Color System
- **Teams** (Authoritative across all charts & tables; teammates share team color with solid vs dashed line styles):
  - Red Bull Racing `#3671c6`, Ferrari `#e8002d`, McLaren `#ff8000`, Mercedes `#00d2be`, Aston Martin `#229971`, Alpine `#0093cc`, Williams `#64c4ff`, RB `#6692ff`, Haas `#b6babd`, Kick Sauber `#52e252`.
- **Tyre Compounds**: Soft `#ef4444`, Medium `#eab308`, Hard `#e5e7eb` (dark border), Intermediate `#22c55e`, Wet `#3b82f6`.

## 3. Python Models & Analytical Upgrades
- **25-Micro-Sector Dominance**: Telemetry-derived 25-bin distance slicing (`0..length_m`) computing exact `driver_a_time_s`, `driver_b_time_s`, and `delta_s` per micro-sector.
- **Robust Track-Temp-Normalized Degradation (`src/models/degradation.py`)**:
  - Filters clean dry laps (`is_accurate`, `not is_deleted`, `not is_pit_in`, `not is_pit_out`).
  - Corrects for linear fuel burn (`0.035 s/lap`) and track temperature (`0.012 s/°C` relative to `30°C` reference).
  - Uses `scipy.stats.siegel` (Siegel repeated-median robust regression) + constrained quadratic fit so traffic/flag outliers don't skew compound curves.
- **Explainable Pit-Stop Undercut/Overcut Simulator (`src/models/pit_simulator.py`)**:
  - Returns explicit breakdown: `fresh_tyre_gain_s`, `deg_penalty_s`, `traffic_penalty_s` (naming the exact car ahead on track), `net_gain_s`, `projected_position_change`, and a `lap_by_lap_delta` series (`baseline_cum_s` vs `proposed_cum_s`) for an interactive crossover sparkline.

## 4. UI & UX Specifications
1. **Top Bar & Dynamic Multi-Season Filters**:
   - Pill nav: `Race overview` | `Tyre strategy` | `Telemetry` | `Track map` | `Race control` | `SQL insights`.
   - Session strip: `Season` (`2022`, `2023`, `2024`, `2025`), `Grand Prix` (filtered by selected season), `Driver A` (all 20), `Driver B` (all 20).
2. **Overview — Full 20-Driver Scrollable Charts**:
   - **Race Positions & Pit-Stop Transitions**: All 20 drivers (`P1..P20`) in a dual-scrollable container with sticky `P1..P20` left axis, sticky right driver badges, pit-stop compound badges, and hover-isolate highlighting.
   - **Race Gap Trace**: All 20 drivers with official team colors (solid/dashed teammate pairs), horizontal/vertical scroll + driver toggle pills.
   - **Race Classification**: Full 20-driver scrollable classification table (`POS`, `DRIVER`, `TEAM`, `BEST LAP`, `STINTS`, `GAP`, `STATUS`).
   - **Race Control Mini-Card**: Top 4 key events + `"Open full Race Control log ↗"` button.
3. **Dedicated `Race control` Page**:
   - Full race FIA Race Control feed (`FLAGS / SC`, `TRACK LIMITS`, `PENALTIES`, `WEATHER`, `PIT`), filterable by category and driver.
4. **Strategy Simulator Overhaul**:
   - Clear Side-by-Side Comparison (`Baseline` vs `Proposed`), 3-row time breakdown (`Fresh Tyre Gain`, `End-of-Stint Deg`, `Rejoin Traffic`), and interactive **Undercut Crossover Sparkline**.
5. **SQL Insights Entry Explainer Popup**:
   - First-visit modal (re-openable via `"How SQL Insights works ?"` button) explaining the DuckDB/PostgreSQL warehouse schema, the 6 analytical queries, and live read-only SQL querying.
