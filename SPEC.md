# PitwallPRO — `pitwall.sql` (The Paddock Edition) (`SPEC.md`)

## 1. Vision & Editorial Design System
**pitwall.sql — The Paddock Edition** is a desktop-first Formula 1 telemetry, race strategy, and analytical SQL showcase. It pairs an editorial motorsport print aesthetic (`#f6f4ee` warm parchment, `#141517` ink, `#d92d20` crimson italic serif, `#d7f542` volt-lime CTA) with live Python (FastAPI, NumPy, SciPy, FastF1) and DuckDB/PostgreSQL analytics.

## 2. Data Engineering & Multi-Season Architecture
- **Dual-Backend Database (`src/db.py`)**:
  - DuckDB (`data/pitwall.duckdb`) by default; switches seamlessly to PostgreSQL (`psycopg`) when `DATABASE_URL` is configured.
- **Multi-Season Dataset (2022, 2023, 2024) & Full 20-Driver Grid**:
  - 24 sessions across 2022–2024 (8 iconic circuits: Monza, Silverstone, Spa, Suzuka, Monaco, Marina Bay Singapore, Interlagos, Red Bull Ring).
  - Full **20-driver grid** per race with official F1 team colors (Ferrari `#e8002d`, McLaren `#ff8000`, Mercedes `#00d2be`, Red Bull `#3671c6`, Aston Martin `#229971`, Alpine `#0093cc`, Williams `#2563eb`, Racing Bulls `#6692ff`, Haas `#6b7280`, Sauber `#52e252`).
- **Full FastF1 Ingestion (`src/ingest/fastf1_loader.py`)**:
  - Ingests `session.laps`, `session.results` -> `session_drivers`, `car_data` + `pos_data` -> `telemetry_samples`, `session.race_control_messages` -> `race_control_events`, and 25-bin GPS micro-sector dominance -> `micro_sectors`.
- **Robust Degradation & Track Temp Model (`src/models/degradation.py`)**:
  - Uses `scipy.stats.siegelslopes` robust regression + `TrackTemp` normalization so traffic/yellow-flag outliers do not skew compound degradation curves.
- **Transparent Pit-Stop Simulator (`src/models/pit_simulator.py`)**:
  - Returns a full breakdown: `baseline_summary`, `proposed_summary`, `fresh_tyre_gain_s`, `deg_penalty_s`, `pit_loss_s`, `net_delta_s`, `verdict`, and `rejoin_traffic`.

## 3. UI & Visualization Upgrades
- **Full-Grid Scrollable Modules**:
  - **Race Positions Bump Chart**: Scrollable 20-driver `P1–P20` chart with pit-stop compound badges and hover-isolation.
  - **Race Gap Trace**: Team-colored gap traces with Top-5 / Top-10 / All-20 toggle and exact Marina Bay & circuit geometry.
  - **Race Classification**: Scrollable 20-driver classification table with team color bars and pit-stop counts.
- **Dedicated Race Control Page**:
  - Top-pill `Race control` tab with full-race FIA message log and category filters (`ALL`, `FLAG`, `SAFETY`, `WEATHER`, `STRATEGY`, `STEWARDS`), while keeping the 3-item summary block on `Race overview`.
- **Telemetry Lab (`Speed & time delta`)**:
  - High-contrast Driver A vs Driver B colors (dashed complementary stroke when same team), clear `+ / -` shaded delta area, and 6-channel synchronized crosshair.
- **SQL Insights Explainer Popup**:
  - Clean modal on entry (plus `? How SQL Insights works` button) explaining the DuckDB/PostgreSQL warehouse, table schema, and live query execution.
