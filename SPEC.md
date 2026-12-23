# PitwallPRO — APEX F1 Strategy & Telemetry Engine (`SPEC.md`)

## 1. Vision & Product Overview
PitwallPRO (**APEX Strategy Engine**) is a full-stack Formula 1 race strategy, telemetry analysis, and SQL analytics platform. It combines a FastF1-compatible data ingestion pipeline, a DuckDB/PostgreSQL analytical data warehouse, Python/SciPy tyre degradation & pit-stop simulation models, and a precision-crafted dark-mode engineering interface.

## 2. Design System & Aesthetic Direction
- **Palette (Obsidian Pitwall)**:
  - Canvas background: `#0b0e14`
  - Card / Panel surface: `#10141c` with `1px solid #1f2633` hairline border
  - Elevated control / Pill surface: `#151b26`
  - Primary Accent (Volt Lime): `#e2ff4d` (active nav icon, primary CTAs: Export, Run preview, Run scenario, section index tags)
  - Driver A (Teal): `#00d4b8`
  - Driver B (Orange): `#ff8a1f`
  - Driver C / Reference (Cornflower Blue): `#5e9eff`
  - Compounds: Soft `#ef4444`, Medium `#eab308`, Hard `#e5e7eb`, Intermediate `#22c55e`, Wet `#3b82f6`
  - Text: Primary `#f3f4f6`, Secondary `#9ca3af`, Muted `#6b7280`
- **Typography**:
  - Display & UI Sans: `Inter` / system geometric sans-serif
  - Telemetry & Data Monospace: `JetBrains Mono` / `ui-monospace` with `font-variant-numeric: tabular-nums`
- **Layout & Navigation**:
  - Collapsible left sidebar (`240px` expanded, `72px` collapsed) with `APEX / STRATEGY ENGINE` brand mark, 5 workspace views (`Overview`, `Telemetry`, `Tyre Strategy`, `Track Map`, `SQL Insights`), live DB status indicator, and `Collapse sidebar` toggle.
  - Sticky top session bar (`SESSION` label, `Season`, `Grand Prix`, `Session`, `Driver A`, `Driver B` selectors, and `Export` CSV/JSON action).
  - Smooth, purposeful micro-interactions: animated chart path drawing on view mount, synchronized vertical crosshair cursor across 6 telemetry channels, interactive circuit micro-sector hover tooltips, and reactive pit-stop simulator updates.

## 3. Data & SQL Architecture
- **Database**: Embedded **DuckDB** (`data/pitwall.duckdb`) using PostgreSQL-compatible SQL (`sql/schema.sql`), plus FastF1 loader (`src/ingest/fastf1_loader.py`) and physics-based multi-GP seeder (`src/ingest/seed_data.py`).
- **Datasets Included**:
  - **2024 British GP (Silverstone)** — 52 laps, rain phase L27–L38, HAM vs NOR vs VER battle
  - **2024 Italian GP (Monza)** — 53 laps, low-downforce 1-stop vs 2-stop undercut
  - **2024 Belgian GP (Spa-Francorchamps)** — 44 laps, Eau Rouge / Kemmel Straight DRS & tyre deg
  - **2024 Japanese GP (Suzuka)** — 53 laps, high-degradation Esses & 130R telemetry
- **Core Tables**:
  1. `circuits` (circuit_id, name, country, length_m, laps, track_temp_c, air_temp_c, svg_path_points JSON)
  2. `sessions` (session_id, season, grand_prix, circuit_id, session_type, total_laps)
  3. `session_drivers` (session_id, driver_code, full_name, team, color_hex, finish_pos, gap_to_leader_s, status, fastest_lap_s, fastest_lap_num)
  4. `laps` (session_id, driver_code, lap_number, lap_time_s, sector_1_us, sector_2_us, sector_3_us, compound, tyre_age, stint_number, gap_to_leader_s, is_pit_in, is_pit_out, is_accurate, is_deleted)
  5. `telemetry_samples` (session_id, driver_code, lap_number, distance_m, speed_kph, throttle_pct, brake_on, gear, drs_open, time_s)
  6. `circuit_corners` (circuit_id, corner_num, name, distance_m, apex_speed_ref_kph, sector_label)
  7. `micro_sectors` (session_id, circuit_id, segment_idx, start_dist_m, end_dist_m, name, driver_a_time_s, driver_b_time_s, faster_driver)
  8. `race_control_events` (session_id, lap_number, title, description, category)

## 4. Python Strategy & Telemetry Models
- **Fuel-Corrected Tyre Degradation (`src/models/degradation.py`)**:
  - Removes linear fuel-weight gain (`~0.035 s/lap` burned) from clean lap times.
  - Fits compound-specific quadratic/exponential wear curves (`Soft`, `Medium`, `Hard`) using `numpy.polyfit` / `scipy.optimize.curve_fit`.
  - Computes optimal pit-window boundaries.
- **Pit-Stop Undercut/Overcut Simulator (`src/models/pit_simulator.py`)**:
  - Compares a user-selected `proposed_lap` and `proposed_compound` against the observed baseline strategy, accounting for pit-lane loss (`~22.4 s`), fresh-tyre delta, out-lap warm-up, and projected rejoin traffic.

## 5. API Endpoints (FastAPI)
- `GET /api/health` — DB & dataset status
- `GET /api/sessions` — Available seasons, Grands Prix, sessions, drivers
- `GET /api/overview` — KPIs, race gap trace, classification, race control, track dominance preview
- `GET /api/telemetry` — Distance-aligned 6-channel telemetry for Driver A & B + corner-entry braking matrix
- `GET /api/strategy` — Fuel-corrected degradation scatter + fitted curves + stint timeline
- `POST /api/strategy/simulate` — Live pit-stop undercut/overcut simulation
- `GET /api/track-map` — Full circuit geometry, corners, micro-sector dominance, decisive segment KPIs
- `GET /api/sql/library` — 6 curated PostgreSQL-compatible strategy queries
- `POST /api/sql/run` — Execute read-only `SELECT` / `WITH` SQL query and return columns, rows, and execution time (ms)
- `GET /api/export` — Download current session analysis as JSON or CSV

## 6. Verification Criteria
- All `pytest` unit and API integration tests pass (`tests/test_models.py`, `tests/test_api.py`, `tests/test_sql.py`).
- Web server starts cleanly and serves all 5 interactive views with zero console errors, responsive layout, real database queries, and accurate circuit geometry.
