# PitwallPRO — Product Requirements & Atomic Task List (`PRD.md`)

- [x] **Task 1–17: Foundation, Paddock Edition UI, Exact Tracks, Dual DB, Race Control & Defenses**
- [x] **Task 18: Bundle & Extract All 24 Official F1 Circuit PNGs**
  - Copy the remaining 12 circuit outline PNGs (`australia`, `barcelona`, `canada`, `china`, `hungary`, `imola`, `lasvegas`, `mexico`, `miami`, `netherland`, `qatar`, `saudi`) into `frontend/assets/circuits/`, expand `circuits_data.py` to all 24 circuits with corners & micro-sectors, and verify `extract_tracks.py` continuity on all 24 tracks.
- [x] **Task 19: Season Cars Table, 2020–2025 Historical Rosters & Distinct Teammate Colors**
  - Add `season_cars` to `sql/schema.sql`, define 2020–2025 season rosters & constructor chassis/PU specs + distinct primary/secondary team livery colors in `src/ingest/season_rosters.py`, and upgrade `src/ingest/seed_data.py` to seed **all 24 GPs × 6 seasons (2020–2025) = 144 races** using vectorized DuckDB DataFrame bulk insertion (< 5s runtime).
- [x] **Task 20: Expose Car Specs & Distinct Colors Across API & Frontend Views**
  - Update `/api/sessions`, `/api/overview`, `/api/telemetry`, `/api/track-map`, and `/api/sql/library` to include `chassis`, `power_unit`, `aero_era`, and distinct teammate `color`s; render a **Constructor & Car Specs** strip/card in the frontend with chassis badges on classification, telemetry, and hero views.
- [x] **Task 21: Final Verification Across All 24 Circuits, 6 Seasons & Tests**
  - Run `python -m src.ingest.seed_data`, full `pytest -v`, and Playwright visual checks across 2020, 2023, and 2025 sessions, then update `README.md` & `progress.txt`.
