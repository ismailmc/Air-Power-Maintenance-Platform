"""
Maintenance Opportunity Windows (Task Piggybacking).
Identifies upcoming maintenance tasks that can be safely combined during an
existing aircraft grounding window, avoiding future separate downtime.
"""
from typing import Dict, Any, List

def detect_opportunity_windows(tasks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    # Group tasks by aircraft
    by_aircraft = {}
    for t in tasks:
        ac_id = t["aircraft_id"]
        by_aircraft.setdefault(ac_id, []).append(t)

    opportunities = []
    for ac_id, ac_tasks in by_aircraft.items():
        if len(ac_tasks) > 1:
            primary_task = max(ac_tasks, key=lambda x: x["estimated_duration_hours"])
            for secondary in ac_tasks:
                if secondary["task_id"] != primary_task["task_id"]:
                    combined_time = primary_task["estimated_duration_hours"] + (secondary["estimated_duration_hours"] * 0.4)  # concurrency efficiency
                    avoided_grounding = secondary["estimated_duration_hours"] + 4.0  # avoided tow and ramp prep
                    net_savings = avoided_grounding - (combined_time - primary_task["estimated_duration_hours"])

                    opportunities.append({
                        "aircraft_id": ac_id,
                        "primary_task_id": primary_task["task_id"],
                        "primary_task_name": primary_task["task_name"],
                        "secondary_task_id": secondary["task_id"],
                        "secondary_task_name": secondary["task_name"],
                        "primary_downtime_hours": primary_task["estimated_duration_hours"],
                        "combined_downtime_hours": round(combined_time, 1),
                        "future_grounding_avoided_hours": round(avoided_grounding, 1),
                        "net_downtime_saved_hours": round(net_savings, 1),
                        "status": "OPPORTUNITY_AVAILABLE"
                    })
    return opportunities
