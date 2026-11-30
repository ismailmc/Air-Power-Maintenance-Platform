"""
Independent Secondary Schedule Constraint Validator.
Strictly verifies that any candidate schedule respects all hard operational,
safety, and resource constraints without exception.
"""
from typing import Dict, Any, List

class ScheduleValidator:
    def __init__(self, technicians: List[Dict[str, Any]], bays: List[Dict[str, Any]], tools: List[Dict[str, Any]], spare_inventory: List[Dict[str, Any]]):
        self.technicians = {t["technician_id"]: t for t in technicians}
        self.bays = {b["bay_id"]: b for b in bays}
        self.tools = {t["tool_id"]: t for t in tools}
        self.spare_inventory = {s["spare_id"]: s for s in spare_inventory}

    def validate_schedule(self, scheduled_tasks: List[Dict[str, Any]], planning_horizon_hours: float = 72.0) -> Dict[str, Any]:
        violations = []
        warnings = []

        # 1. Technician constraints: non-overlap & qualification
        tech_intervals = {}
        for t in scheduled_tasks:
            tech_id = t.get("assigned_technician_id")
            if not tech_id:
                violations.append(f"Task {t['task_id']} has no assigned technician.")
                continue
            if tech_id not in self.technicians:
                violations.append(f"Task {t['task_id']} assigned unknown technician {tech_id}.")
                continue

            tech_info = self.technicians[tech_id]
            req_skill = t.get("required_skill")
            if req_skill and req_skill not in tech_info.get("skills", []):
                violations.append(
                    f"Skill Mismatch: Task {t['task_id']} requires '{req_skill}', but {tech_id} only possesses {tech_info.get('skills')}."
                )

            s = t.get("assigned_start_hour", 0.0)
            e = t.get("assigned_end_hour", s + t.get("estimated_duration_hours", 0.0))
            if tech_id not in tech_intervals:
                tech_intervals[tech_id] = []
            tech_intervals[tech_id].append((s, e, t["task_id"]))

        for tech_id, intervals in tech_intervals.items():
            intervals.sort(key=lambda x: x[0])
            for i in range(len(intervals) - 1):
                s1, e1, id1 = intervals[i]
                s2, e2, id2 = intervals[i + 1]
                if s2 < e1:
                    violations.append(
                        f"Technician Double-Booking: {tech_id} assigned to task {id1} [{s1}h-{e1}h] and {id2} [{s2}h-{e2}h] simultaneously."
                    )

        # 2. Bay constraints: capacity / non-overlap
        bay_intervals = {}
        for t in scheduled_tasks:
            bay_id = t.get("assigned_bay_id")
            if not bay_id:
                violations.append(f"Task {t['task_id']} has no assigned maintenance bay.")
                continue
            if bay_id not in self.bays:
                violations.append(f"Task {t['task_id']} assigned unknown bay {bay_id}.")
                continue

            s = t.get("assigned_start_hour", 0.0)
            e = t.get("assigned_end_hour", s + t.get("estimated_duration_hours", 0.0))
            if bay_id not in bay_intervals:
                bay_intervals[bay_id] = []
            bay_intervals[bay_id].append((s, e, t["task_id"]))

        for bay_id, intervals in bay_intervals.items():
            intervals.sort(key=lambda x: x[0])
            for i in range(len(intervals) - 1):
                s1, e1, id1 = intervals[i]
                s2, e2, id2 = intervals[i + 1]
                if s2 < e1:
                    violations.append(
                        f"Bay Overflow: Bay {bay_id} has overlapping bookings: task {id1} [{s1}h-{e1}h] and task {id2} [{s2}h-{e2}h]."
                    )

        # 3. Tool constraints
        tool_intervals = {}
        for t in scheduled_tasks:
            tool_id = t.get("required_tool")
            if tool_id and tool_id in self.tools:
                s = t.get("assigned_start_hour", 0.0)
                e = t.get("assigned_end_hour", s + t.get("estimated_duration_hours", 0.0))
                if tool_id not in tool_intervals:
                    tool_intervals[tool_id] = []
                tool_intervals[tool_id].append((s, e, t["task_id"]))

        for tool_id, intervals in tool_intervals.items():
            tool_cap = self.tools[tool_id].get("quantity", 1)
            # Check overlap at any point in time
            time_events = []
            for s, e, tid in intervals:
                time_events.append((s, 1, tid))
                time_events.append((e, -1, tid))
            time_events.sort(key=lambda x: (x[0], x[1]))
            active_tools = 0
            for tm, delta, tid in time_events:
                active_tools += delta
                if active_tools > tool_cap:
                    violations.append(
                        f"Tool Conflict: Tool {tool_id} (capacity {tool_cap}) exceeds limit at hour {tm} due to concurrent task allocations."
                    )
                    break

        # 4. Spare inventory constraints & arrival precedence
        # Track stock timeline
        spare_usage = {}
        for t in scheduled_tasks:
            spare_id = t.get("required_spare")
            qty = t.get("quantity_required", 0)
            if spare_id and qty > 0:
                s = t.get("assigned_start_hour", 0.0)
                if spare_id not in spare_usage:
                    spare_usage[spare_id] = []
                spare_usage[spare_id].append((s, qty, t["task_id"]))

        for spare_id, usages in spare_usage.items():
            inv = self.spare_inventory.get(spare_id, {"quantity_available": 0, "next_replenishment_hours": None, "next_replenishment_qty": 0})
            init_stock = inv["quantity_available"]
            replenish_time = inv.get("next_replenishment_hours")
            replenish_qty = inv.get("next_replenishment_qty", 0)

            # Sort usages chronologically
            usages.sort(key=lambda x: x[0])
            current_stock = init_stock
            replenished = False

            for s_time, qty, tid in usages:
                if replenish_time is not None and s_time >= replenish_time and not replenished:
                    current_stock += replenish_qty
                    replenished = True

                if current_stock < qty:
                    violations.append(
                        f"Spare Stockout Violation: Task {tid} requires {qty} units of spare '{spare_id}' at hour {s_time}, but available stock is only {current_stock}."
                    )
                current_stock -= qty

        # 5. Mandatory deadlines
        overdue_tasks = []
        for t in scheduled_tasks:
            deadline = t.get("deadline_hour", planning_horizon_hours)
            end_time = t.get("assigned_end_hour", 0.0)
            if end_time > deadline:
                msg = f"Task {t['task_id']} finishes at {end_time}h, exceeding deadline of {deadline}h."
                if t.get("mandatory", False):
                    violations.append(f"MANDATORY OVERDUE: {msg}")
                else:
                    warnings.append(f"Non-mandatory delay: {msg}")
                overdue_tasks.append(t["task_id"])

        is_valid = len(violations) == 0
        return {
            "is_valid": is_valid,
            "violations_count": len(violations),
            "violations": violations,
            "warnings_count": len(warnings),
            "warnings": warnings,
            "overdue_tasks": overdue_tasks
        }
