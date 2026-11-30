"""
Aircraft and Fleet Readiness State Machine.
Calculates strict availability according to:
Availability(t) = (safe & maintenance-complete & resource-cleared & non-grounded) / Total Fleet.
"""
from typing import Dict, Any, List

def calculate_fleet_availability(aircraft_records: List[Dict[str, Any]]) -> Dict[str, Any]:
    total_fleet = len(aircraft_records)
    if total_fleet == 0:
        return {"total": 0, "available": 0, "availability_rate_pct": 0.0, "unavailable_by_reason": {}}

    available_count = 0
    unavailable_by_reason = {}

    for ac in aircraft_records:
        status = ac.get("availability_status", "AVAILABLE")
        if status == "AVAILABLE":
            available_count += 1
        else:
            reason = ac.get("grounding_reason") or status
            unavailable_by_reason[status] = unavailable_by_reason.get(status, 0) + 1

    rate = (available_count / total_fleet) * 100.0
    return {
        "total_aircraft": total_fleet,
        "available_aircraft": available_count,
        "unavailable_aircraft": total_fleet - available_count,
        "availability_rate_pct": round(rate, 1),
        "status_distribution": unavailable_by_reason
    }
