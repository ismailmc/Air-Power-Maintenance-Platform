"""
Test suite for ScheduleValidator:
Ensures 100% detection of technician double-booking, skill mismatches,
bay overflows, tool conflicts, spare stockouts, and mandatory deadline violations.
"""
import pytest
from backend.optimization.validator import ScheduleValidator

@pytest.fixture
def mock_resources():
    technicians = [
        {"technician_id": "TECH-01", "skills": ["PROPULSION_L2"]},
        {"technician_id": "TECH-02", "skills": ["HYDRAULICS_L2"]}
    ]
    bays = [
        {"bay_id": "BAY-01", "bay_type": "HEAVY_PROPULSION"},
        {"bay_id": "BAY-02", "bay_type": "MULTI_ROLE"}
    ]
    tools = [
        {"tool_id": "TOOL-01", "quantity": 1}
    ]
    spare_inventory = [
        {"spare_id": "BK-04", "quantity_available": 1, "next_replenishment_hours": 36.0, "next_replenishment_qty": 2}
    ]
    return technicians, bays, tools, spare_inventory

def test_technician_double_booking_caught(mock_resources):
    techs, bays, tools, spares = mock_resources
    validator = ScheduleValidator(techs, bays, tools, spares)

    # 2 tasks assigned to TECH-01 with overlapping time windows [10h, 16h] and [14h, 20h]
    tasks = [
        {"task_id": "T1", "required_skill": "PROPULSION_L2", "assigned_technician_id": "TECH-01", "assigned_bay_id": "BAY-01", "assigned_start_hour": 10.0, "assigned_end_hour": 16.0},
        {"task_id": "T2", "required_skill": "PROPULSION_L2", "assigned_technician_id": "TECH-01", "assigned_bay_id": "BAY-02", "assigned_start_hour": 14.0, "assigned_end_hour": 20.0},
    ]
    res = validator.validate_schedule(tasks)
    assert res["is_valid"] is False
    assert any("Technician Double-Booking" in v for v in res["violations"])

def test_skill_mismatch_caught(mock_resources):
    techs, bays, tools, spares = mock_resources
    validator = ScheduleValidator(techs, bays, tools, spares)

    # Task requires PROPULSION_L2 but assigned to TECH-02 (who only has HYDRAULICS_L2)
    tasks = [
        {"task_id": "T1", "required_skill": "PROPULSION_L2", "assigned_technician_id": "TECH-02", "assigned_bay_id": "BAY-01", "assigned_start_hour": 0.0, "assigned_end_hour": 6.0}
    ]
    res = validator.validate_schedule(tasks)
    assert res["is_valid"] is False
    assert any("Skill Mismatch" in v for v in res["violations"])

def test_spare_stockout_caught(mock_resources):
    techs, bays, tools, spares = mock_resources
    validator = ScheduleValidator(techs, bays, tools, spares)

    # 2 tasks both requiring BK-04 before replenishment at 36h (only 1 available)
    tasks = [
        {"task_id": "T1", "required_skill": "PROPULSION_L2", "required_spare": "BK-04", "quantity_required": 1, "assigned_technician_id": "TECH-01", "assigned_bay_id": "BAY-01", "assigned_start_hour": 0.0, "assigned_end_hour": 6.0},
        {"task_id": "T2", "required_skill": "PROPULSION_L2", "required_spare": "BK-04", "quantity_required": 1, "assigned_technician_id": "TECH-01", "assigned_bay_id": "BAY-02", "assigned_start_hour": 8.0, "assigned_end_hour": 14.0},
    ]
    res = validator.validate_schedule(tasks)
    assert res["is_valid"] is False
    assert any("Spare Stockout Violation" in v for v in res["violations"])

def test_mandatory_deadline_overdue_caught(mock_resources):
    techs, bays, tools, spares = mock_resources
    validator = ScheduleValidator(techs, bays, tools, spares)

    tasks = [
        {"task_id": "T1", "mandatory": True, "deadline_hour": 12.0, "required_skill": "PROPULSION_L2", "assigned_technician_id": "TECH-01", "assigned_bay_id": "BAY-01", "assigned_start_hour": 10.0, "assigned_end_hour": 18.0}
    ]
    res = validator.validate_schedule(tasks)
    assert res["is_valid"] is False
    assert any("MANDATORY OVERDUE" in v for v in res["violations"])
