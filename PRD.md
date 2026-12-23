# PitwallPRO — Product Requirements & Atomic Task List (`PRD.md`)

Execute one atomic task at a time, run tests/checks, update `progress.txt`, and commit cleanly.

- [x] **Task 1: Project Scaffolding & Database Schema**
  - Create directory structure (`src/`, `src/ingest/`, `src/models/`, `src/api/`, `sql/`, `frontend/`, `tests/`), `requirements.txt`, and `sql/schema.sql` defining all 8 tables in PostgreSQL-compatible DuckDB SQL.
- [x] **Task 2: Multi-Circuit Physics Seeder & FastF1 Loader**
  - Implement `src/ingest/circuits_data.py` (accurate XY coordinates & named corners for Silverstone, Monza, Spa, Suzuka), `src/ingest/seed_data.py` (populating `data/pitwall.duckdb` with realistic laps, stints, micro-sectors, race control, and 500-point distance-aligned telemetry), and `src/ingest/fastf1_loader.py` (optional live FastF1 session importer).
- [x] **Task 3: Python Tyre Degradation & Pit-Stop Simulator Models**
  - Implement `src/models/degradation.py` (fuel-corrected compound curve fitting) and `src/models/pit_simulator.py` (undercut/overcut finish-time gain & rejoin traffic model) with `tests/test_models.py`.
- [x] **Task 4: SQL Strategy Query Library & Read-Only Executor**
  - Implement `sql/queries.py` (6 curated strategy queries: Sector dominance, Pit-lane transit, Stint pace, Rolling degradation, Race gap trace, Undercut outcomes) and `src/api/sql_runner.py` (safe read-only SQL validation & execution) with `tests/test_sql.py`.
- [ ] **Task 5: FastAPI Backend & Export Endpoints**
  - Implement `src/api/main.py` with all REST endpoints (`/api/health`, `/api/sessions`, `/api/overview`, `/api/telemetry`, `/api/strategy`, `/api/strategy/simulate`, `/api/track-map`, `/api/sql/library`, `/api/sql/run`, `/api/export`) and static file serving, plus `tests/test_api.py`.
- [ ] **Task 6: APEX Frontend Shell, Design Tokens & Navigation**
  - Build `frontend/index.html`, `frontend/css/tokens.css`, `frontend/css/layout.css`, `frontend/css/components.css`, and `frontend/js/app.js` matching the obsidian + volt-lime design system, collapsible sidebar, sticky session filter bar, and Export modal/download.
- [ ] **Task 7: Interactive Charts, Circuit Track Map & All 5 Workspace Views**
  - Implement `frontend/js/charts.js` (animated SVG/Canvas gap trace, 6-channel synchronized telemetry with interactive crosshair, degradation scatter+curve, stint Gantt timeline), `frontend/js/trackMap.js` (multi-circuit SVG renderer with micro-sector coloring & corner tooltips), and the 5 views (`overview.js`, `telemetry.js`, `strategy.js`, `trackmap.js`, `sql.js`).
- [ ] **Task 8: End-to-End Verification & Polish**
  - Run full `pytest` suite, start FastAPI server, verify every API endpoint and UI view against `SPEC.md`, and finalize `README.md`.
