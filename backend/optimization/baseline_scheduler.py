"""
Feasible Resource-Aware Earliest Due Date (EDD) Baseline Scheduler.
Sorts tasks by deadline, but assigns only when compatible technicians,
skills, bays, tools, and spares are strictly available.
Respects all hard safety and resource constraints.
"""
from typing import Dict, Any, List
import copy

class FeasibleEddBaselineScheduler:
    def __init__(self, technicians: List[Dict[str, Any]], bays: List[Dict[str, Any]], tools: List[Dict[str, Any]], spare_inventory: List[Dict[str, Any]]):
        self.technicians = technicians
        self.bays = bays
        self.tools = tools
        self.spare_inventory = {s["spare_id"]: copy.deepcopy(s) for s in spare_inventory}

    def solve(self, tasks: List[Dict[str, Any]], planning_horizon_hours: float = 72.0) -> Dict[str, Any]:
        # Sort tasks by deadline (Earliest Due Date)
        sorted_tasks = sorted(tasks, key=lambda t: (t.get("deadline_hour", 72.0), -1 if t.get("mandatory") else 0))

        # Track schedule state over time
        tech_free_until = {t["technician_id"]: 0.0 for t in self.technicians}
        bay_free_until = {b["bay_id"]: 0.0 for b in self.bays}
        
        # Tools: track intervals [(s, e)]
        tool_intervals = {tool["tool_id"]: [] for tool in self.tools}

        # Spares: timeline of arrivals and consumed units
        spare_current_stock = {sid: inv["quantity_available"] for sid, inv in self.spare_inventory.items()}
        spare_replenish = {sid: (inv.get("next_replenishment_hours"), inv.get("next_replenishment_qty", 0)) for sid, inv in self.spare_inventory.items()}
        spare_history = {sid: [] for sid in self.spare_inventory}

        scheduled_results = []
        step_hours = 0.5  # discrete search step in hours

        for task in sorted_tasks:
            duration = task["estimated_duration_hours"]
            req_skill = task.get("required_skill")
            req_bay_type = task.get("required_bay_type")
            req_tool = task.get("required_tool")
            req_spare = task.get("required_spare")
            spare_qty = task.get("quantity_required", 0)
            earliest_allowed = task.get("earliest_start_hour", 0.0)

            # Compatible technicians
            candidate_techs = [
                t["technician_id"] for t in self.technicians
                if req_skill in t.get("skills", [])
            ]
            # Compatible bays
            candidate_bays = [
                b["bay_id"] for b in self.bays
                if req_bay_type == "RAPID_INSPECTION" or b["bay_type"] in [req_bay_type, "MULTI_ROLE"]
            ]

            # Find earliest feasible start time t
            assigned = False
            curr_t = earliest_allowed

            while curr_t + duration <= planning_horizon_hours:
                # Check spare availability at curr_t
                spare_ok = True
                if req_spare and spare_qty > 0:
                    avail_qty = self.spare_inventory[req_spare]["quantity_available"]
                    rep_t, rep_q = spare_replenish.get(req_spare, (None, 0))
                    # Add replenishment if curr_t >= rep_t
                    if rep_t is not None and curr_t >= rep_t:
                        avail_qty += rep_q
                    # Deduct previously scheduled consumptions before curr_t
                    for c_time, c_q in spare_history[req_spare]:
                        if c_time <= curr_t:
                            avail_qty -= c_q
                    if avail_qty < spare_qty:
                        spare_ok = False

                if not spare_ok:
                    curr_t += step_hours
                    continue

                # Check if a compatible technician and bay are both free from curr_t to curr_t + duration
                selected_tech = None
                for tid in candidate_techs:
                    if tech_free_until[tid] <= curr_t:
                        selected_tech = tid
                        break

                selected_bay = None
                for bid in candidate_bays:
                    if bay_free_until[bid] <= curr_t:
                        selected_bay = bid
                        break

                # Check tool availability
                tool_ok = True
                if req_tool and req_tool in tool_intervals:
                    max_tools = next((tl["quantity"] for tl in self.tools if tl["tool_id"] == req_tool), 1)
                    # Check overlap during [curr_t, curr_t + duration]
                    concurrent = 0
                    for s_int, e_int in tool_intervals[req_tool]:
                        if not (curr_t + duration <= s_int or curr_t >= e_int):
                            concurrent += 1
                    if concurrent >= max_tools:
                        tool_ok = False

                if selected_tech and selected_bay and tool_ok:
                    # Allocate!
                    end_t = curr_t + duration
                    tech_free_until[selected_tech] = end_t
                    bay_free_until[selected_bay] = end_t
                    if req_tool:
                        tool_intervals[req_tool].append((curr_t, end_t))
                    if req_spare and spare_qty > 0:
                        spare_history[req_spare].append((curr_t, spare_qty))

                    task_record = copy.deepcopy(task)
                    task_record["assigned_start_hour"] = round(curr_t, 1)
                    task_record["assigned_end_hour"] = round(end_t, 1)
                    task_record["assigned_technician_id"] = selected_tech
                    task_record["assigned_bay_id"] = selected_bay
                    scheduled_results.append(task_record)
                    assigned = True
                    break

                curr_t += step_hours

            if not assigned:
                # If cannot be scheduled inside horizon, assign beyond horizon or flag
                task_record = copy.deepcopy(task)
                task_record["assigned_start_hour"] = planning_horizon_hours + 1.0
                task_record["assigned_end_hour"] = planning_horizon_hours + 1.0 + duration
                task_record["assigned_technician_id"] = candidate_techs[0] if candidate_techs else "UNASSIGNED"
                task_record["assigned_bay_id"] = candidate_bays[0] if candidate_bays else "UNASSIGNED"
                task_record["unresolved"] = True
                scheduled_results.append(task_record)

        return {
            "solver": "FEASIBLE_RESOURCE_AWARE_EDD_BASELINE",
            "scheduled_tasks": scheduled_results
        }
