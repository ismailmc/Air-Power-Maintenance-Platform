"""Optimization & Benchmarking API Router."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import (
    MaintenanceTaskModel, TechnicianModel, MaintenanceBayModel,
    ToolModel, SpareInventoryModel, AircraftModel
)
from backend.optimization.benchmarking import OptimizerBenchmarkRunner

router = APIRouter(prefix="/api/optimization", tags=["Optimization"])

def _build_runner(db: Session):
    tasks = [{
        "task_id": t.task_id, "aircraft_id": t.aircraft_id, "task_name": t.task_name,
        "estimated_duration_hours": t.estimated_duration_hours, "earliest_start_hour": t.earliest_start_hour,
        "deadline_hour": t.deadline_hour, "mandatory": t.mandatory, "required_skill": t.required_skill,
        "required_bay_type": t.required_bay_type, "required_tool": t.required_tool,
        "required_spare": t.required_spare, "quantity_required": t.quantity_required, "priority": t.priority
    } for t in db.query(MaintenanceTaskModel).all()]

    techs = [{"technician_id": t.technician_id, "alias": t.alias, "skills": t.skills} for t in db.query(TechnicianModel).all()]
    bays = [{"bay_id": b.bay_id, "bay_type": b.bay_type, "capacity": b.capacity} for b in db.query(MaintenanceBayModel).all()]
    tools = [{"tool_id": t.tool_id, "quantity": t.quantity} for t in db.query(ToolModel).all()]
    spares = [{
        "spare_id": s.spare_id, "quantity_available": s.quantity_available,
        "next_replenishment_hours": s.next_replenishment_hours, "next_replenishment_qty": s.next_replenishment_qty
    } for s in db.query(SpareInventoryModel).all()]
    aircraft = [{"aircraft_id": a.aircraft_id, "availability_status": a.availability_status} for a in db.query(AircraftModel).all()]

    return OptimizerBenchmarkRunner(techs, bays, tools, spares, aircraft), tasks

@router.get("/benchmark")
def get_optimization_benchmark(db: Session = Depends(get_db)):
    runner, tasks = _build_runner(db)
    benchmark = runner.run_benchmark(tasks, planning_horizon_hours=72.0)
    return benchmark
