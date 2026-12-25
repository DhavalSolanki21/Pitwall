# PitwallPRO — Product Requirements & Atomic Task List (`PRD.md`)

- [x] **Task 1–11: Initial APEX + Paddock Edition Foundation**
- [x] **Task 12: Exact Circuit Contour Extractor & 12-Circuit Multi-Season Assets**
  - Write `src/ingest/extract_tracks.py` to trace exact closed-loop `(x, y, dist_m)` centerlines from the provided circuit PNGs (`Monza`, `Silverstone`, `Spa`, `Suzuka`, `Monaco`, `Singapore`, `Brazil`, `Austria`, `Bahrain`, `Azerbaijan`, `USA`, `Abu Dhabi`), copy the 4 additional circuit PNGs into `frontend/assets/circuits/`, and verify smooth closed loops.
- [x] **Task 13: Dual-Backend DB (`DuckDB` / `PostgreSQL`), 2022–2025 20-Driver Seeder & Full FastF1 Loader**
  - Update `src/db.py` (`DATABASE_URL` PostgreSQL support via `psycopg`), `sql/schema.sql` (richer `race_control_events` + `weather_meta`), `src/ingest/seed_data.py` (4 seasons `2022–2025`, 12 circuits, all 20 drivers with official team colors, 25-micro-sector dominance, full race control feeds), and upgrade `src/ingest/fastf1_loader.py` for full laps + telemetry + weather + race control ingestion.
- [x] **Task 14: Robust SciPy Degradation Model, Explainable Pit Simulator & 25-Micro-Sector API**
  - Upgrade `src/models/degradation.py` (Siegel/Huber robust regression + track-temp normalization), `src/models/pit_simulator.py` (component breakdown + lap-by-lap crossover curve), and `src/api/main.py` (20-driver overview, `/api/race-control`, `/api/ingest`, season-filtered sessions) with updated `pytest` tests.
- [x] **Task 15: UI Overhaul — 20-Driver Scrollable Charts, Exact Team Colors & Season Switching**
  - Upgrade `frontend/js/app.js`, `frontend/js/charts.js`, `frontend/js/trackMap.js`, and `frontend/js/views/overview.js` with Season (`2022–2025`) filtering, 20-driver bi-directionally scrollable & hover-isolated Race Positions Bump Chart, 20-driver Gap Trace, full 20-driver Classification table, and 25-micro-sector real-outline Track Maps.
- [x] **Task 16: Dedicated Race Control Page, Explainable Strategy Simulator & SQL Insights Popup**
  - Create `frontend/js/views/racecontrol.js`, upgrade `frontend/js/views/strategy.js` (time breakdown + undercut crossover sparkline), upgrade `frontend/js/views/sql.js` (interactive "What is SQL Insights?" welcome explainer popup + `?` reopen trigger), and update `frontend/css/components.css` & `frontend/index.html`.
- [x] **Task 17: Full Verification, Live Server Probe, README Update & GitHub Push**
  - Run `pytest -v`, verify all API endpoints and live server rendering, update `README.md` and `progress.txt`, and push cleanly to `origin main`.
