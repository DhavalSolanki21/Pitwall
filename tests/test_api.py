"""End-to-end API tests for pitwall.sql v2.0 FastAPI backend."""
from fastapi.testclient import TestClient

from src.api.main import app

client = TestClient(app)


def test_health_and_sessions():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    s = client.get("/api/sessions")
    assert s.status_code == 200
    sessions = s.json()["sessions"]
    assert len(sessions) == 144
    assert len(sessions[0]["drivers"]) == 20
    assert sessions[0]["drivers"][0]["chassis"] != ""


def test_overview_20_drivers_race_control_and_track_map():
    ov = client.get("/api/overview?session_id=2024_singapore_race&driver_a=NOR&driver_b=VER")
    assert ov.status_code == 200
    data = ov.json()
    assert len(data["classification"]) == 20
    assert len(data["season_cars"]) == 10
    assert len(data["positions_trace"]) == 20
    assert len(data["gap_traces"]) == 20
    assert len(data["micro_sectors"]) == 25
    assert data["circuit"]["image_url"] == "/assets/circuits/singapore.png"

    rc = client.get("/api/race-control?session_id=2024_singapore_race")
    assert rc.status_code == 200
    assert rc.json()["total"] >= 10

    tm = client.get("/api/track-map?session_id=2025_italian_race&driver_a=NOR&driver_b=LEC")
    assert tm.status_code == 200
    assert tm.json()["circuit_id"] == "monza"
    assert len(tm.json()["micro_sectors"]) == 25


def test_telemetry_any_driver_and_strategy():
    tel = client.get("/api/telemetry?session_id=2024_singapore_race&driver_a=ALO&driver_b=HUL")
    assert tel.status_code == 200
    assert len(tel.json()["channels"]["driver_a"]) == 200
    assert len(tel.json()["braking_matrix"]) == 3

    st = client.get("/api/strategy?session_id=2024_british_race&driver_a=HAM")
    assert st.status_code == 200
    assert "Medium" in st.json()["degradation"]["curves"]

    sim = client.post(
        "/api/strategy/simulate",
        json={"session_id": "2024_british_race", "driver_code": "HAM", "proposed_lap": 36, "proposed_compound": "Soft"},
    )
    assert sim.status_code == 200
    assert "lap_by_lap_delta" in sim.json()


def test_sql_endpoints_and_export():
    lib = client.get("/api/sql/library")
    assert lib.status_code == 200
    assert len(lib.json()["queries"]) == 6

    run_res = client.post(
        "/api/sql/run",
        json={"session_id": "2025_italian_race", "sql": lib.json()["queries"][0]["sql"]},
    )
    assert run_res.status_code == 200
    assert run_res.json()["row_count"] == 20

    exp = client.get("/api/export?session_id=2025_italian_race&format=csv")
    assert exp.status_code == 200
    assert "driver_code,team,lap_number" in exp.text
