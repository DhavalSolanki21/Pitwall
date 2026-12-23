# PitwallPRO — APEX F1 Strategy & Telemetry Engine

An F1 race strategy, telemetry comparison, and SQL analytics platform built with **Python (FastAPI, NumPy, SciPy, Pandas, FastF1)**, **DuckDB (PostgreSQL-compatible analytical SQL)**, and a dark-mode **APEX Strategy Engine** UI.

## Features
- **01 · Race Overview**: KPI cards, interactive multi-driver race gap trace with rain-phase markers, top-5 classification, race control timeline, and live micro-sector circuit preview.
- **02 · Head-to-Head Telemetry**: 6-channel distance-aligned comparison (`Speed`, `Throttle`, `Brake`, `Gear`, `DRS`, `Time Delta`) with a synchronized crosshair cursor and corner-entry braking consistency matrix.
- **03 · Tyre Strategy**: Fuel-corrected tyre degradation curve fitting (`Soft`, `Medium`, `Hard`), interactive undercut/overcut pit-stop simulator, and race stint Gantt timeline.
- **04 · Track Map**: Multi-circuit SVG schematics (Silverstone, Monza, Spa-Francorchamps, Suzuka) with corner markers, micro-sector dominance coloring, and hover deltas.
- **05 · SQL Insights**: 6 curated PostgreSQL-compatible analytical queries (`CTE / ROW_NUMBER`, `LEAD`, `PERCENTILE_CONT`, `Rolling AVG`, `Windowed MIN`, `LAG / LEAD`) + live read-only SQL execution against DuckDB and CSV export.

## Quick Start
```bash
pip install -r requirements.txt
python -m src.ingest.seed_data
uvicorn src.api.main:app --reload --port 8000
```
Open `http://127.0.0.1:8000` in your browser.

## Optional Live FastF1 Ingestion
```python
from src.ingest.fastf1_loader import ingest_fastf1_session
ingest_fastf1_session(2024, "Silverstone", "R")
```

## Run Tests
```bash
pytest -v
```
