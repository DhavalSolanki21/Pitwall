# PitwallPRO — Product Requirements & Atomic Task List (`PRD.md`)

- [x] **Task 1: Project Scaffolding & Database Schema**
- [x] **Task 2: Multi-Circuit Physics Seeder & FastF1 Loader**
- [x] **Task 3: Python Tyre Degradation & Pit-Stop Simulator Models**
- [x] **Task 4: SQL Strategy Query Library & Read-Only Executor**
- [x] **Task 5: FastAPI Backend & Export Endpoints**
- [x] **Task 6: APEX Frontend Shell, Design Tokens & Navigation**
- [x] **Task 7: Interactive Charts, Circuit Track Map & All 5 Workspace Views**
- [x] **Task 8: End-to-End Verification & Polish**
- [x] **Task 9: Expand Dataset to 8 Grands Prix & Bundle Real Circuit Outline Assets**
  - Copy circuit outline PNGs from `F1 Telemetry Case Study and Design System (Concept) (Community) (1)` into `frontend/assets/circuits/`, add Monaco, Singapore, Interlagos, and Red Bull Ring to `circuits_data.py` & `seed_data.py`, and expose `circuit_image_url`, `round_num`, `event_date`, and `corners_count` in `/api/overview` and `/api/track-map`.
- [x] **Task 10: Paddock Edition Editorial Design System & Top-Pill Navigation**
  - Redesign `frontend/index.html`, `tokens.css`, `layout.css`, and `components.css` to the warm parchment (`#f6f4ee`) *pitwall.sql — The Paddock Edition* aesthetic with `Barlow Condensed` + `Instrument Serif` + `Inter` + `JetBrains Mono`, centered pill navigation, `FIG. 01 / CIRCUIT MAP` hero, 4 numbered KPI cards, and dark Paddock Note banner.
- [x] **Task 11: Race Positions Bump Chart, Enhanced Stint Timeline & Telemetry Lab**
  - Add the full-field **Race Positions Bump Chart** with pit-stop compound badges (`race-positions-live`), upgrade **Stint Timeline** with stint lap counts & pit-lap badges (`tyre-strategy-live`), upgrade **Telemetry Lab** with the `Speed & time delta` + `Where the lap was won` editorial split + 6-channel crosshair stack, and verify all 5 views + `pytest`.
