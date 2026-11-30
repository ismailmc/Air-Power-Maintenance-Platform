"""Readiness Recovery & Feasibility Boundary API Router."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.schemas.schemas import TargetFeasibilityRequest
from backend.app.api.optimization import _build_runner

router = APIRouter(prefix="/api/feasibility", tags=["Feasibility"])

@router.post("/evaluate")
def evaluate_feasibility(req: TargetFeasibilityRequest, db: Session = Depends(get_db)):
    runner, tasks = _build_runner(db)
    res = runner.evaluate_target_feasibility(
        tasks=tasks,
        target_availability_pct=req.target_availability_pct,
        planning_horizon_hours=req.planning_horizon_hours,
        uncertainty_profile=req.uncertainty_profile
    )
    return res
