"""Predictive Health API Router."""
from fastapi import APIRouter, Query
from backend.ml.rul_predictor import RulPredictor
from backend.app.schemas.schemas import PredictionWhyResponse

router = APIRouter(prefix="/api/predictions", tags=["Predictions"])
predictor = RulPredictor()

@router.get("/fleet-predictions")
def get_fleet_predictions():
    """Returns predictive health status across all 20 aircraft."""
    aircraft_ids = [f"A{str(i).zfill(3)}" for i in range(1, 21)]
    results = []
    for aid in aircraft_ids:
        res = predictor.predict_component_health(aircraft_id=aid, component_name="Propulsion")
        results.append(res)
    return {"count": len(results), "predictions": results}

@router.get("/why", response_model=PredictionWhyResponse)
def get_prediction_audit_trail(
    aircraft_id: str = Query(..., description="Aircraft identifier, e.g., A017"),
    component_name: str = Query("Propulsion", description="Component name")
):
    """
    The 'WHY?' Evidence Drawer endpoint.
    Returns full scientific audit breakdown: model version, uncertainty interval,
    sensor coverage, freshness, training similarity, and provenance.
    """
    res = predictor.predict_component_health(aircraft_id=aircraft_id, component_name=component_name)
    return PredictionWhyResponse(**res)
