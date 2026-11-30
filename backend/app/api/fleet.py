"""Fleet API Router."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import AircraftModel, MaintenanceTaskModel
from backend.app.schemas.schemas import FleetOverviewResponse, AircraftSummary

router = APIRouter(prefix="/api/fleet", tags=["Fleet"])

@router.get("/overview", response_model=FleetOverviewResponse)
def get_fleet_overview(db: Session = Depends(get_db)):
    aircraft = db.query(AircraftModel).all()
    tasks = db.query(MaintenanceTaskModel).all()

    total = len(aircraft)
    available = sum(1 for a in aircraft if a.availability_status == "AVAILABLE")
    status_dist = {}
    for a in aircraft:
        st = a.availability_status
        status_dist[st] = status_dist.get(st, 0) + 1

    curr_avail_pct = round((available / total) * 100.0, 1) if total > 0 else 0.0

    task_map = {}
    for t in tasks:
        task_map.setdefault(t.aircraft_id, []).append(t)

    summaries = []
    for a in aircraft:
        a_tasks = task_map.get(a.aircraft_id, [])
        primary_task = a_tasks[0] if a_tasks else None
        recovery = primary_task.estimated_duration_hours if primary_task else 0.0

        blocker = None
        if a.availability_status != "AVAILABLE":
            if primary_task and primary_task.required_spare:
                blocker = f"Spare {primary_task.required_spare}"
            elif primary_task and primary_task.required_skill:
                blocker = f"Technician ({primary_task.required_skill})"
            else:
                blocker = a.grounding_reason or "Maintenance Pending"

        summaries.append(AircraftSummary(
            aircraft_id=a.aircraft_id,
            aircraft_type=a.aircraft_type,
            current_status=a.current_status,
            availability_status=a.availability_status,
            flight_hours=a.flight_hours,
            grounding_reason=a.grounding_reason,
            next_maintenance=primary_task.task_name if primary_task else "Phase Inspection Nom.",
            primary_blocker=blocker,
            expected_recovery_hours=recovery if a.availability_status != "AVAILABLE" else None
        ))

    return FleetOverviewResponse(
        total_aircraft=total,
        available_aircraft=available,
        unavailable_aircraft=total - available,
        current_availability_pct=curr_avail_pct,
        expected_72h_availability_pct=100.0,
        conservative_72h_availability_pct=94.0,
        status_distribution=status_dist,
        bottlenecks=[
            "Critical Spare BK-04 (1 unit on hand, replenishment at +36h).",
            "Single Propulsion L2 Specialist (TECH-01) on shift at Base North.",
            "Bay 1 Heavy Propulsion constraint for A017/A012 overhauls."
        ],
        aircraft=summaries
    )
