"""End-to-end API tests for the APEX Strategy Engine FastAPI backend."""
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
    assert len(sessions) == 24


def test_overview_and_track_map():
    ov = client.get("/api/overview?session_id=2024_british_race&driver_a=HAM&driver_b=NOR")
    assert ov.status_code == 200
    data = ov.json()
    assert data["kpis"]["leader_code"] == "HAM"
    assert len(data["classification"]) == 20
    assert data["circuit"]["image_url"] == "/assets/circuits/silverstone.png"
    assert len(data["positions_trace"]) == 20

    rc = client.get("/api/race-control?session_id=2024_british_race")
    assert rc.status_code == 200
    assert len(rc.json()["events"]) >= 8

    tm = client.get("/api/track-map?session_id=2024_italian_race&driver_a=LEC&driver_b=NOR")
    assert tm.status_code == 200
    assert tm.json()["circuit_id"] == "monza"
    assert len(tm.json()["micro_sectors"]) == 6


def test_telemetry_and_strategy():
    tel = client.get("/api/telemetry?session_id=2024_british_race&driver_a=HAM&driver_b=NOR")
    assert tel.status_code == 200
    assert len(tel.json()["channels"]["driver_a"]) == 160
    assert len(tel.json()["braking_matrix"]) == 3

    st = client.get("/api/strategy?session_id=2024_british_race&driver_a=HAM")
    assert st.status_code == 200
    assert "Medium" in st.json()["degradation"]["curves"]

    sim = client.post(
        "/api/strategy/simulate",
        json={"session_id": "2024_british_race", "driver_code": "HAM", "proposed_lap": 37, "proposed_compound": "Soft"},
    )
    assert sim.status_code == 200
    assert sim.json()["projected_gain_s"] < 0


def test_sql_endpoints_and_export():
    lib = client.get("/api/sql/library")
    assert lib.status_code == 200
    assert len(lib.json()["queries"]) == 6

    run_res = client.post(
        "/api/sql/run",
        json={"session_id": "2024_british_race", "sql": lib.json()["queries"][0]["sql"]},
    )
    assert run_res.status_code == 200
    assert run_res.json()["row_count"] > 0

    exp = client.get("/api/export?session_id=2024_british_race&format=csv")
    assert exp.status_code == 200
    assert "driver_code,team,lap_number" in exp.text
