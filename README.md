# pitwall.sql — F1 Strategy & Telemetry Engine (*The Paddock Edition*)

An end-to-end Formula 1 race strategy, telemetry comparison, and SQL analytics platform built with **Python (FastAPI, NumPy, SciPy, Pandas, FastF1)**, **DuckDB / PostgreSQL** (`DATABASE_URL` dual-backend), and an editorial **Paddock Edition** frontend.

## Highlights
- **Full 24-Circuit Calendar × 6 Seasons (`2020–2025`) = 144 Races**: Exact closed-loop track geometry extracted from all **24 official F1 circuit PNGs** (`extract_tracks.py`), `173,520` race laps, and vectorized DuckDB ingestion (< 5s seed).
- **2020–2025 Constructor Car Specs & Distinct Team Livery Colors**: Authentic historical chassis, power units, regulation eras (`13" High-Downforce` to `18" Ground-Effect`), weights, and distinct Car 1 / Car 2 teammate colors (`season_cars`).
- **20-Driver Scrollable Race Overview**: Locked 3-column `P1–P20` Race Positions Bump Chart with smooth cubic overtaking curves & pit-stop compound badges, 20-driver Gap Trace, full 20-driver Classification with chassis badges, and Constructor Specs Grid.
- **Dedicated Race Control Page**: Complete FIA Race Control log (`FLAGS / VSC / SC`, `TRACK LIMITS`, `PENALTIES`, `WEATHER`, `PIT`) with filters and search.
- **Explainable Pit-Stop Simulator & SciPy Degradation**: Track-temp-normalized `Siegel` / quadratic wear curves + undercut/overcut simulator with 3-part breakdown and **Undercut Crossover Sparkline**.
- **25-Micro-Sector Track Map & Telemetry Lab**: Distance-aligned 6-channel crosshair stack + 25 telemetry-derived micro-sectors per circuit.
- **SQL Insights Warehouse**: Built-in explainer guide + 6 curated PostgreSQL-compatible analytical queries + live read-only SQL execution and CSV export.

## Quick Start
```bash
pip install -r requirements.txt
python -m src.ingest.seed_data
uvicorn src.api.main:app --reload --port 8000
```
Open `http://127.0.0.1:8000` in your browser.

## Live FastF1 Ingestion & PostgreSQL
```bash
python -m src.ingest.fastf1_loader --year 2024 --gp "Singapore" --session R
```
Set `DATABASE_URL=postgresql://user:pass@host:5432/pitwall` to switch from embedded DuckDB to PostgreSQL.

## Run Tests
```bash
pytest -v
```

## Live Deployment
- **Render Backend + Web App**: `https://pitwall-ckzz.onrender.com/`
- **Netlify Proxy Config**: Configured in `netlify.toml` (`/api/*` -> `https://pitwall-ckzz.onrender.com/api/:splat`).
