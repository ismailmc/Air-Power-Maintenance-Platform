"""
Test suite for Canonical Scenario Disruption:
1. Baseline scenario SIH-DEMO-01 v14.
2. Apply 12-hour delay to BK-04 spare replenishment.
3. Scenario version increments to v15.
4. Solver recomputes new schedule and updates readiness timeline.
"""
import pytest
from backend.simulation.disruptions import ScenarioDisruptionEngine
from backend.optimization.benchmarking import OptimizerBenchmarkRunner

def test_spare_delay_disruption():
    initial_version = 14
    spare_inventory = [
        {"spare_id": "BK-04", "quantity_available": 1, "next_replenishment_hours": 36.0, "next_replenishment_qty": 2},
        {"spare_id": "HYD-PUMP-02", "quantity_available": 1, "next_replenishment_hours": 18.0, "next_replenishment_qty": 2}
    ]

    res = ScenarioDisruptionEngine.apply_spare_delay(
        scenario_version=initial_version,
        spare_inventory=spare_inventory,
        spare_id="BK-04",
        delay_hours=12.0
    )

    assert res["scenario_version"] == 15
    assert res["affected_spare"]["new_replenishment_hour"] == 48.0
    assert res["affected_spare"]["previous_replenishment_hour"] == 36.0

    # Ensure updated inventory has the new delay
    bk04 = next(s for s in res["updated_inventory"] if s["spare_id"] == "BK-04")
    assert bk04["next_replenishment_hours"] == 48.0
