# pitwall.sql — F1 Strategy & Telemetry Engine (*The Paddock Edition*)

An end-to-end Formula 1 race strategy, telemetry comparison, and SQL analytics platform built with **Python (FastAPI, NumPy, SciPy, Pandas, FastF1)**, **DuckDB / PostgreSQL** (`DATABASE_URL` dual-backend), and an editorial **Paddock Edition** frontend.

## Highlights
- **Multi-Season Archive (2022–2025) & 12 Real Circuits**: Exact closed-loop track geometry extracted directly from circuit outline PNGs (`extract_tracks.py`) across Monza, Silverstone, Marina Bay (Singapore), Spa-Francorchamps, Suzuka, Monaco, Interlagos, Red Bull Ring, Bahrain, Baku, COTA (Austin), and Yas Marina — `36` sessions, `41,920` laps, and `57,600` telemetry samples across all **20 drivers**.
- **20-Driver Scrollable Race Overview**: Full-field `P1–P20` Race Positions Bump Chart (with pinned position/driver axes, pit-stop compound badges, and hover-isolate), 20-driver Gap Trace using official team colors, full 20-driver scrollable Classification table, and Race Control highlights.
- **Dedicated Race Control Page**: Full FIA Race Control log (`FLAGS / VSC / SC`, `TRACK LIMITS`, `PENALTIES`, `WEATHER`, `PIT`) with category filters and keyword search.
- **Explainable Pit-Stop Simulator & SciPy Degradation**: Track-temperature-normalized `Siegel` robust regression curves (`Soft`, `Medium`, `Hard`) + undercut/overcut simulator showing explicit `Fresh Tyre Gain`, `End-of-Stint Deg`, `Rejoin Traffic`, and an interactive **Undercut Crossover Sparkline**.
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
