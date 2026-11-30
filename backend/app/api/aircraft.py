"""Aircraft Digital Twin API Router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import AircraftModel, ComponentModel, MaintenanceTaskModel, TechnicalLogModel
from backend.app.schemas.schemas import AircraftDigitalTwin, ComponentHealthDetail
from backend.ml.rul_predictor import RulPredictor

router = APIRouter(prefix="/api/aircraft", tags=["Aircraft"])
predictor = RulPredictor()

@router.get("/{aircraft_id}", response_model=AircraftDigitalTwin)
def get_aircraft_digital_twin(aircraft_id: str, db: Session = Depends(get_db)):
    ac = db.query(AircraftModel).filter(AircraftModel.aircraft_id == aircraft_id).first()
    if not ac:
        raise HTTPException(status_code=404, detail=f"Aircraft {aircraft_id} not found in fleet.")

    components = db.query(ComponentModel).filter(ComponentModel.aircraft_id == aircraft_id).all()
    tasks = db.query(MaintenanceTaskModel).filter(MaintenanceTaskModel.aircraft_id == aircraft_id).all()
    logs = db.query(TechnicalLogModel).filter(TechnicalLogModel.aircraft_id == aircraft_id).all()

    comp_details = []
    for c in components:
        # Get live prediction if propulsion
        pred_rul = c.predicted_rul_hours
        if c.component_type == "PROPULSION":
            p = predictor.predict_component_health(aircraft_id, "Propulsion", operational_hours=c.operating_hours)
            pred_rul = p["rul_expected_hours"]

        comp_details.append(ComponentHealthDetail(
            component_id=c.component_id,
            component_type=c.component_type,
            component_name=c.component_name,
            current_health_state=c.current_health_state,
            health_index_pct=c.health_index_pct,
            operating_hours=c.operating_hours,
            predicted_rul_hours=pred_rul,
            criticality=c.criticality
        ))

    task_dicts = [{
        "task_id": t.task_id, "task_name": t.task_name, "priority": t.priority,
        "duration_hours": t.estimated_duration_hours, "required_skill": t.required_skill,
        "required_spare": t.required_spare, "required_bay_type": t.required_bay_type,
        "trigger_type": t.trigger_type, "status": t.status
    } for t in tasks]

    log_dicts = [{
        "log_id": l.log_id, "record_type": l.record_type, "severity": l.severity,
        "description": l.description, "timestamp": l.timestamp, "reported_by": l.reported_by_alias
    } for l in logs]

    recovery_h = sum(t.estimated_duration_hours for t in tasks) if ac.availability_status != "AVAILABLE" else None

    return AircraftDigitalTwin(
        aircraft_id=ac.aircraft_id,
        aircraft_type=ac.aircraft_type,
        commissioned_year=ac.commissioned_year,
        flight_hours=ac.flight_hours,
        flight_cycles=ac.flight_cycles,
        current_status=ac.current_status,
        availability_status=ac.availability_status,
        grounding_reason=ac.grounding_reason,
        expected_recovery_hours=recovery_h,
        components=comp_details,
        active_tasks=task_dicts,
        technical_logs=log_dicts,
        provenance={
            "scenario_id": ac.scenario_id,
            "data_classification": "SYNTHETIC OPERATIONAL SCENARIO DATA",
            "last_synced": ac.last_updated
        }
    )
