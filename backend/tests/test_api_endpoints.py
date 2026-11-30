"""
Test suite for FastAPI REST API endpoints.
Verifies response codes, schemas, and live computations.
"""
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

def test_health_endpoint(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "OPERATIONAL"
    assert data["platform"] == "AIR POWER"

def test_fleet_overview(client):
    r = client.get("/api/fleet/overview")
    assert r.status_code == 200
    data = r.json()
    assert data["total_aircraft"] == 20
    assert data["available_aircraft"] == 13
    assert data["current_availability_pct"] == 65.0
    assert len(data["aircraft"]) == 20

def test_aircraft_digital_twin_a017(client):
    r = client.get("/api/aircraft/A017")
    assert r.status_code == 200
    data = r.json()
    assert data["aircraft_id"] == "A017"
    assert len(data["components"]) == 5
    prop = next(c for c in data["components"] if c["component_type"] == "PROPULSION")
    assert prop["predicted_rul_hours"] == 54.0

def test_predictions_why_endpoint(client):
    r = client.get("/api/predictions/why?aircraft_id=A017&component_name=Propulsion")
    assert r.status_code == 200
    data = r.json()
    assert data["aircraft_id"] == "A017"
    assert data["rul_expected_hours"] == 54.0
    assert data["rul_interval_lower_hours"] == 47.0
    assert data["trust"]["trust_rating"] in ["HIGH", "MODERATE"]
    assert "SYNTHETIC SCENARIO LOGIC" in data["provenance"]["operational_task_mapping_nature"]

def test_optimization_benchmark(client):
    r = client.get("/api/optimization/benchmark")
    assert r.status_code == 200
    data = r.json()
    assert "baseline_edd" in data
    assert "air_power_cpsat" in data
    assert data["air_power_cpsat"]["validator_passed"] is True

def test_feasibility_evaluation(client):
    r = client.post("/api/feasibility/evaluate", json={"target_availability_pct": 75.0, "planning_horizon_hours": 72.0})
    assert r.status_code == 200
    data = r.json()
    assert data["status"] in ["ACHIEVABLE", "CONDITIONALLY ACHIEVABLE", "INFEASIBLE"]
    assert "binding_constraints" in data

def test_data_fabric_status(client):
    r = client.get("/api/data-sources/status")
    assert r.status_code == 200
    data = r.json()
    assert data["offline_mode_active"] is True
    assert len(data["sources"]) >= 4

def test_mission_readiness_report(client):
    r = client.get("/api/reports/readiness-audit")
    assert r.status_code == 200
    data = r.json()
    assert "report_id" in data
    assert data["platform_title"].startswith("AIR POWER")
