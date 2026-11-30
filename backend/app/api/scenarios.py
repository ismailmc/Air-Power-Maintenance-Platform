"""Scenario Management & Live Disruption API Router."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import ScenarioModel, SpareInventoryModel
from backend.app.schemas.schemas import SpareDelayRequest
from backend.simulation.disruptions import ScenarioDisruptionEngine
from backend.app.database.seed_data import populate_seed_data

router = APIRouter(prefix="/api/scenarios", tags=["Scenarios"])

@router.get("/current")
def get_current_scenario(db: Session = Depends(get_db)):
    sc = db.query(ScenarioModel).filter(ScenarioModel.active == True).first()
    return {
        "scenario_id": sc.scenario_id if sc else "SIH-DEMO-01",
        "version": sc.scenario_version if sc else 14,
        "description": sc.description if sc else "",
        "planning_horizon_hours": sc.planning_horizon_hours if sc else 72,
        "disruptions": sc.disruptions if sc else []
    }

@router.post("/disrupt/spare-delay")
def apply_spare_delay_disruption(req: SpareDelayRequest, db: Session = Depends(get_db)):
    sc = db.query(ScenarioModel).filter(ScenarioModel.active == True).first()
    curr_v = sc.scenario_version if sc else 14

    inventories = [{
        "spare_id": s.spare_id, "quantity_available": s.quantity_available,
        "next_replenishment_hours": s.next_replenishment_hours, "next_replenishment_qty": s.next_replenishment_qty
    } for s in db.query(SpareInventoryModel).all()]

    result = ScenarioDisruptionEngine.apply_spare_delay(
        scenario_version=curr_v,
        spare_inventory=inventories,
        spare_id=req.spare_id,
        delay_hours=req.delay_hours
    )

    # Update database records
    if sc:
        sc.scenario_version = result["scenario_version"]
        disruptions = list(sc.disruptions or [])
        disruptions.append(result["disruption_event"])
        sc.disruptions = disruptions

    db_item = db.query(SpareInventoryModel).filter(SpareInventoryModel.spare_id == req.spare_id).first()
    if db_item:
        db_item.next_replenishment_hours = result["affected_spare"]["new_replenishment_hour"]

    db.commit()
    return result

@router.post("/reset")
def reset_scenario_to_canonical(db: Session = Depends(get_db)):
    populate_seed_data(db)
    return {"status": "SUCCESS", "message": "Demonstrator fleet reset to canonical SIH-DEMO-01 v14 snapshot."}
