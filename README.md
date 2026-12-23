# pitwall.sql — F1 Strategy & Telemetry Engine (*The Paddock Edition*)

An end-to-end Formula 1 race strategy, telemetry comparison, and SQL analytics platform built with **Python (FastAPI, NumPy, SciPy, Pandas, FastF1)**, **DuckDB (PostgreSQL-compatible analytical SQL)**, and an editorial **Paddock Edition** frontend.

## Highlights
- **8 Grands Prix & Real Circuit Outlines**: Italian GP (Monza), British GP (Silverstone), Belgian GP (Spa-Francorchamps), Japanese GP (Suzuka), Monaco GP, Singapore GP, São Paulo GP (Interlagos), and Austrian GP (Red Bull Ring) — `3,872` race laps and `25,600` distance-aligned telemetry samples.
- **Race Overview & Positions Bump Chart**: Full-field `P1–P8` lap-by-lap position trace with pit-stop compound badges, race gap trace with weather phases, top-5 classification, and race control log.
- **Telemetry Lab**: `Speed & time delta` comparison, `Where the lap was won` breakdown, 6-channel synchronized crosshair stack (`Speed`, `Throttle`, `Brake`, `Gear`, `DRS`, `Time Delta`), and corner-entry braking consistency matrix.
- **Tyre Strategy & Pit-Stop Simulator**: Fuel-corrected quadratic degradation curves (`Soft`, `Medium`, `Hard`), interactive undercut/overcut finish-time gain simulator, and stint timeline with lap counts & pit-lap badges.
- **Micro-Sector Track Map**: Interactive circuit schematics colored by faster driver per micro-sector with hover deltas.
- **SQL Insights Warehouse**: 6 curated PostgreSQL-compatible analytical queries (`CTE / ROW_NUMBER`, `LEAD`, `PERCENTILE_CONT`, `Rolling AVG`, `Windowed MIN`, `LAG / LEAD`) + live read-only SQL execution against DuckDB and CSV export.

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

## Auto-Deploy Setup (Netlify + Render)
1. **Backend (Render)**: Connect `DhavalSolanki21/Pitwall` on [Render](https://render.com) using `render.yaml` (`autoDeploy: true` on `main`).
2. **Frontend (Netlify)**: Connect `DhavalSolanki21/Pitwall` on Netlify (`publish = "frontend"` via `netlify.toml`). If your Render URL differs from `https://pitwall-api.onrender.com`, update the `to =` line in `netlify.toml`.
3. Every `git push origin main` will automatically run GitHub Actions CI (`pytest -v`), redeploy the Render API, and redeploy the Netlify frontend.
