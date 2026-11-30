"""
Air Power Canonical Scenario Disruptions & Versioning Engine.
Allows controlled disruptions (e.g., Delay Spare BK-04 by 12 hours) and increments scenario version.
"""
import copy
from typing import Dict, Any, List

class ScenarioDisruptionEngine:
    @staticmethod
    def apply_spare_delay(
        scenario_version: int,
        spare_inventory: List[Dict[str, Any]],
        spare_id: str = "BK-04",
        delay_hours: float = 12.0
    ) -> Dict[str, Any]:
        """
        Applies delay to critical spare delivery, advancing scenario version (v14 -> v15).
        """
        updated_inv = copy.deepcopy(spare_inventory)
        affected = None
        for item in updated_inv:
            if item["spare_id"] == spare_id:
                old_h = item.get("next_replenishment_hours", 36.0)
                item["next_replenishment_hours"] = old_h + delay_hours
                affected = {
                    "spare_id": spare_id,
                    "previous_replenishment_hour": old_h,
                    "new_replenishment_hour": item["next_replenishment_hours"],
                    "delay_applied_hours": delay_hours
                }
                break

        new_version = scenario_version + 1
        disruption_event = {
            "disruption_type": "SPARE_ARRIVAL_DELAY",
            "spare_id": spare_id,
            "delay_hours": delay_hours,
            "new_scenario_version": new_version,
            "details": f"Critical spare {spare_id} replenishment delayed by {delay_hours}h (Arrives at +{affected['new_replenishment_hour']}h instead of +{affected['previous_replenishment_hour']}h)."
        }

        return {
            "scenario_version": new_version,
            "disruption_event": disruption_event,
            "updated_inventory": updated_inv,
            "affected_spare": affected
        }
