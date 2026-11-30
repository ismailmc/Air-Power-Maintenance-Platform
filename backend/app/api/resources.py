"""Maintenance Resources API Router: Spares, Technicians, Bays, Tools."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import SpareInventoryModel, SpareModel, TechnicianModel, MaintenanceBayModel, ToolModel

router = APIRouter(prefix="/api/resources", tags=["Resources"])

@router.get("/spares")
def get_spares(db: Session = Depends(get_db)):
    spares = db.query(SpareModel).all()
    inventories = {inv.spare_id: inv for inv in db.query(SpareInventoryModel).all()}
    res = []
    for sp in spares:
        inv = inventories.get(sp.spare_id)
        res.append({
            "spare_id": sp.spare_id,
            "spare_name": sp.spare_name,
            "component_family": sp.component_family,
            "criticality": sp.criticality,
            "lead_time_hours": sp.lead_time_hours,
            "repairable": sp.repairable,
            "quantity_available": inv.quantity_available if inv else 0,
            "next_replenishment_hours": inv.next_replenishment_hours if inv else None,
            "next_replenishment_qty": inv.next_replenishment_qty if inv else 0
        })
    return {"count": len(res), "spares": res}

@router.get("/technicians")
def get_technicians(db: Session = Depends(get_db)):
    techs = db.query(TechnicianModel).all()
    return {"count": len(techs), "technicians": [{
        "technician_id": t.technician_id, "alias": t.alias, "location": t.location,
        "skills": t.skills, "available": t.available, "shift_start": t.shift_start_hour, "shift_end": t.shift_end_hour
    } for t in techs]}

@router.get("/bays")
def get_bays(db: Session = Depends(get_db)):
    bays = db.query(MaintenanceBayModel).all()
    return {"count": len(bays), "bays": [{
        "bay_id": b.bay_id, "bay_name": b.bay_name, "bay_type": b.bay_type,
        "location": b.location, "capacity": b.capacity, "status": b.status
    } for b in bays]}

@router.get("/tools")
def get_tools(db: Session = Depends(get_db)):
    tools = db.query(ToolModel).all()
    return {"count": len(tools), "tools": [{
        "tool_id": t.tool_id, "tool_name": t.tool_name, "tool_type": t.tool_type,
        "quantity": t.quantity, "available": t.available
    } for t in tools]}
