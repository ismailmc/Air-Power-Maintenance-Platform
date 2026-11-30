"""
Test suite for Feasible Resource-Aware EDD Baseline vs CP-SAT Optimizer.
Verifies that CP-SAT solver finds an optimal or feasible schedule,
satisfies all validator constraints, and produces complete benchmark telemetry.
"""
import pytest
from backend.app.database.connection import SessionLocal, init_db
from backend.app.database.models import (
    AircraftModel, MaintenanceTaskModel, TechnicianModel,
    MaintenanceBayModel, ToolModel, SpareInventoryModel
)
from backend.app.database.seed_data import populate_seed_data
from backend.optimization.benchmarking import OptimizerBenchmarkRunner

@pytest.fixture(scope="module")
def seeded_db():
    init_db()
    session = SessionLocal()
    populate_seed_data(session)
    yield session
    session.close()

def test_benchmark_runner_execution(seeded_db):
    tasks = [
        {
            "task_id": t.task_id,
            "aircraft_id": t.aircraft_id,
            "task_name": t.task_name,
            "estimated_duration_hours": t.estimated_duration_hours,
            "earliest_start_hour": t.earliest_start_hour,
            "deadline_hour": t.deadline_hour,
            "mandatory": t.mandatory,
            "required_skill": t.required_skill,
            "required_bay_type": t.required_bay_type,
            "required_tool": t.required_tool,
            "required_spare": t.required_spare,
            "quantity_required": t.quantity_required,
            "priority": t.priority
        }
        for t in seeded_db.query(MaintenanceTaskModel).all()
    ]
    techs = [
        {"technician_id": t.technician_id, "alias": t.alias, "skills": t.skills}
        for t in seeded_db.query(TechnicianModel).all()
    ]
    bays = [
        {"bay_id": b.bay_id, "bay_type": b.bay_type, "capacity": b.capacity}
        for b in seeded_db.query(MaintenanceBayModel).all()
    ]
    tools = [
        {"tool_id": t.tool_id, "quantity": t.quantity}
        for t in seeded_db.query(ToolModel).all()
    ]
    spares = [
        {
            "spare_id": s.spare_id,
            "quantity_available": s.quantity_available,
            "next_replenishment_hours": s.next_replenishment_hours,
            "next_replenishment_qty": s.next_replenishment_qty
        }
        for s in seeded_db.query(SpareInventoryModel).all()
    ]
    aircraft = [
        {"aircraft_id": a.aircraft_id, "availability_status": a.availability_status}
        for a in seeded_db.query(AircraftModel).all()
    ]

    runner = OptimizerBenchmarkRunner(techs, bays, tools, spares, aircraft)
    res = runner.run_benchmark(tasks, planning_horizon_hours=72.0)

    # Verify both models ran and produced results
    assert "baseline_edd" in res
    assert "air_power_cpsat" in res

    # CP-SAT must pass all independent validator checks
    assert res["air_power_cpsat"]["validator_passed"] is True
    assert res["air_power_cpsat"]["technician_conflicts"] == 0
    assert res["air_power_cpsat"]["bay_conflicts"] == 0
    assert res["air_power_cpsat"]["spare_violations"] == 0

    # Baseline is also feasible and resource-aware (User correction #3)
    assert res["baseline_edd"]["validator_passed"] is True
    assert res["baseline_edd"]["technician_conflicts"] == 0
    assert res["baseline_edd"]["bay_conflicts"] == 0
    assert res["baseline_edd"]["spare_violations"] == 0

    # Ensure actual measured outputs exist
    assert res["air_power_cpsat"]["fleet_availability_72h_pct"] > 0
    assert res["air_power_cpsat"]["total_unavailable_aircraft_hours"] > 0
