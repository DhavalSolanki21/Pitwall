# PitwallPRO — Product Requirements & Atomic Task List (`PRD.md`)

- [x] **Task 1–11: Core Engine, Paddock Edition UI & 8-GP Dataset**
- [x] **Task 12: Dual-Backend DB, Robust SciPy Degradation & Full FastF1 Loader**
  - Update `src/db.py` for `DATABASE_URL` PostgreSQL/DuckDB dual-backend, upgrade `src/models/degradation.py` with `scipy.stats.siegelslopes` + `track_temp_c` normalization, and upgrade `src/ingest/fastf1_loader.py` to ingest telemetry, drivers, race control messages, and 25-micro-sector dominance.
- [x] **Task 13: Multi-Season (2022–2024) 20-Driver Seeder & Accurate Marina Bay / Circuit Layouts**
  - Expand `src/ingest/seed_data.py` to 2022, 2023, and 2024 seasons with all 20 drivers, official team colors, full race control logs (10+ events per race), and refine Marina Bay Street Circuit geometry in `src/ingest/circuits_data.py`.
- [x] **Task 14: Backend API & Transparent Pit Simulator Breakdown**
  - Update `src/models/pit_simulator.py` with clear baseline vs. proposed breakdown (`fresh_tyre_gain_s`, `deg_penalty_s`, `verdict`), and update `src/api/main.py` to expose `season` filtering, full 20-driver classification/positions/gaps, and full race control log.
- [x] **Task 15: UI Upgrades — Scrollable 20-Driver Charts, Race Control Page, Clear Pit Simulator, Speed/Delta Contrast & SQL Popup**
  - Update `frontend/index.html`, `app.js`, `charts.js`, `overview.js`, `strategy.js`, `telemetry.js`, `sql.js`, and add `racecontrol.js` with the SQL Insights explainer modal, scrollable 20-driver positions/gaps/classification, transparent Strategy Simulator breakdown, and distinct same-team Speed/Delta strokes.
- [x] **Task 16: Full Verification & GitHub Push**
  - Re-seed DuckDB, run `pytest -v`, verify all endpoints and UI modules, update `README.md`, and push to `DhavalSolanki21/Pitwall`.
