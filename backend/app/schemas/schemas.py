"""
Pydantic Schemas for Air Power API.
Strongly typed models representing domain entities and solver outputs.
"""
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class AircraftSummary(BaseModel):
    aircraft_id: str
    aircraft_type: str
    current_status: str
    availability_status: str
    flight_hours: float
    grounding_reason: Optional[str] = None
    next_maintenance: Optional[str] = None
    primary_blocker: Optional[str] = None
    expected_recovery_hours: Optional[float] = None

class FleetOverviewResponse(BaseModel):
    total_aircraft: int
    available_aircraft: int
    unavailable_aircraft: int
    current_availability_pct: float
    expected_72h_availability_pct: float
    conservative_72h_availability_pct: float
    status_distribution: Dict[str, int]
    bottlenecks: List[str]
    aircraft: List[AircraftSummary]

class ComponentHealthDetail(BaseModel):
    component_id: str
    component_type: str
    component_name: str
    current_health_state: str
    health_index_pct: float
    operating_hours: float
    predicted_rul_hours: Optional[float] = None
    criticality: str

class AircraftDigitalTwin(BaseModel):
    aircraft_id: str
    aircraft_type: str
    commissioned_year: int
    flight_hours: float
    flight_cycles: int
    current_status: str
    availability_status: str
    grounding_reason: Optional[str] = None
    expected_recovery_hours: Optional[float] = None
    components: List[ComponentHealthDetail]
    active_tasks: List[Dict[str, Any]]
    technical_logs: List[Dict[str, Any]]
    provenance: Dict[str, Any]

class PredictionWhyResponse(BaseModel):
    aircraft_id: str
    component_name: str
    rul_expected_hours: float
    rul_interval_lower_hours: float
    rul_interval_upper_hours: float
    planning_threshold_hours: float
    planning_action: str
    risk_assessment: str
    trust: Dict[str, Any]
    provenance: Dict[str, Any]

class TargetFeasibilityRequest(BaseModel):
    target_availability_pct: float = 75.0
    planning_horizon_hours: float = 72.0
    uncertainty_profile: str = "EXPECTED"  # OPTIMISTIC, EXPECTED, CONSERVATIVE

class SpareDelayRequest(BaseModel):
    spare_id: str = "BK-04"
    delay_hours: float = 12.0
