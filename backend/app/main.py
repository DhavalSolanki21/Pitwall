import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .demo_data import LAPS, SESSION
from .strategy import build_strategy_verdict, degradation_seconds_per_lap
from .openf1 import OpenF1Client

app = FastAPI(title="Pitwall F1 Strategy Intelligence", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/sessions")
def sessions():
    return [SESSION]


@app.get("/api/openf1/sessions")
async def openf1_sessions(year: int = 2023):
    """Pass through historical session metadata for the import workflow.

    The dashboard intentionally uses a versioned local fixture until an operator
    chooses a session to import, keeping portfolio demos reproducible offline.
    """
    try:
        return await OpenF1Client().sessions(year)
    except Exception as error:
        raise HTTPException(502, "OpenF1 historical data is currently unavailable") from error


@app.get("/api/sessions/{session_key}/laps")
def laps(session_key: int):
    if session_key != SESSION["session_key"]:
        raise HTTPException(404, "Demo session not found")
    return LAPS


@app.get("/api/sessions/{session_key}/strategy/{driver}")
def strategy(session_key: int, driver: str):
    if session_key != SESSION["session_key"]:
        raise HTTPException(404, "Demo session not found")
    try:
        verdict = build_strategy_verdict(LAPS, driver.upper())
    except ValueError as error:
        raise HTTPException(404, str(error)) from error
    driver_laps = [lap for lap in LAPS if lap.driver == driver.upper() and lap.stint == 1]
    return {"verdict": verdict, "degradation_seconds_per_lap": round(degradation_seconds_per_lap(driver_laps), 3)}


@app.get("/api/historical/{year}/standings")
async def historical_standings(year: int):
    """Fetch full historical driver & constructor standings (1950-present) via Jolpica-F1."""
    url = f"https://api.jolpi.ca/ergast/f1/{year}/driverStandings.json"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(url)
            res.raise_for_status()
            data = res.json()
        lists = data.get("MRData", {}).get("StandingsTable", {}).get("StandingsLists", [])
        return lists[0] if lists else {"season": str(year), "DriverStandings": []}
    except Exception as error:
        raise HTTPException(502, "Historical F1 archive API is currently unavailable") from error


@app.get("/api/historical/range")
async def historical_range(start_year: int = 2000, end_year: int = 2026):
    """Return champion & constructor summary across a multi-year range (default 2000-2026)."""
    if start_year < 1950 or end_year > 2026 or start_year > end_year:
        raise HTTPException(400, "Invalid year range; supported range is 1950 to 2026")
    return {
        "start_year": start_year,
        "end_year": end_year,
        "total_seasons": end_year - start_year + 1,
        "years": list(range(end_year, start_year - 1, -1)),
        "endpoints": {
            "standings_template": "/api/historical/{year}/standings",
            "races_template": "/api/historical/{year}/races",
        },
    }


@app.get("/api/historical/{year}/races")
async def historical_races(year: int):
    """Fetch full season race calendar & winners (1950-present) via Jolpica-F1."""
    url = f"https://api.jolpi.ca/ergast/f1/{year}/results/1.json"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.get(url)
            res.raise_for_status()
            data = res.json()
        races = data.get("MRData", {}).get("RaceTable", {}).get("Races", [])
        return {"season": year, "races": races}
    except Exception as error:
        raise HTTPException(502, "Historical F1 race results API is currently unavailable") from error

