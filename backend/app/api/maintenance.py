"""Maintenance Tasks & Opportunity Windows API Router."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import MaintenanceTaskModel
from backend.optimization.opportunity_windows import detect_opportunity_windows

router = APIRouter(prefix="/api/maintenance", tags=["Maintenance"])

@router.get("/tasks")
def get_maintenance_tasks(db: Session = Depends(get_db)):
    tasks = db.query(MaintenanceTaskModel).all()
    res = [{
        "task_id": t.task_id, "aircraft_id": t.aircraft_id, "task_name": t.task_name,
        "priority": t.priority, "duration_hours": t.estimated_duration_hours,
        "earliest_start_hour": t.earliest_start_hour, "deadline_hour": t.deadline_hour,
        "mandatory": t.mandatory, "required_skill": t.required_skill,
        "required_bay_type": t.required_bay_type, "required_tool": t.required_tool,
        "required_spare": t.required_spare, "quantity_required": t.quantity_required,
        "trigger_type": t.trigger_type, "status": t.status
    } for t in tasks]
    return {"count": len(res), "tasks": res}

@router.get("/opportunity-windows")
def get_opportunity_windows(db: Session = Depends(get_db)):
    tasks = db.query(MaintenanceTaskModel).all()
    task_dicts = [{
        "task_id": t.task_id, "aircraft_id": t.aircraft_id, "task_name": t.task_name,
        "estimated_duration_hours": t.estimated_duration_hours, "priority": t.priority
    } for t in tasks]
    opps = detect_opportunity_windows(task_dicts)
    return {"count": len(opps), "opportunities": opps}
