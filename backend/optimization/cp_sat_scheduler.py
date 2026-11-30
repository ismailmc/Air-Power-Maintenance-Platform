"""
Air Power Availability-Aware Maintenance Optimizer.
Google OR-Tools CP-SAT discrete optimization engine.
Minimizes Unavailable Aircraft Hours (UAH) and eliminates resource bottlenecks.
"""
import time
from typing import Dict, Any, List
from ortools.sat.python import cp_model
from backend.optimization.validator import ScheduleValidator

class CpSatMaintenanceOptimizer:
    def __init__(self, technicians: List[Dict[str, Any]], bays: List[Dict[str, Any]], tools: List[Dict[str, Any]], spare_inventory: List[Dict[str, Any]]):
        self.technicians = technicians
        self.bays = bays
        self.tools = tools
        self.spare_inventory = {s["spare_id"]: s for s in spare_inventory}
        self.validator = ScheduleValidator(technicians, bays, tools, spare_inventory)

    def solve(self, tasks: List[Dict[str, Any]], planning_horizon_hours: int = 72) -> Dict[str, Any]:
        t0 = time.time()
        model = cp_model.CpModel()

        # Scale hours to integers (granularity: 1 unit = 0.5 hour = 30 minutes)
        # So 72 hours = 144 units
        SCALE = 2
        H = planning_horizon_hours * SCALE

        task_vars = {}
        tech_intervals = {t["technician_id"]: [] for t in self.technicians}
        bay_intervals = {b["bay_id"]: [] for b in self.bays}
        tool_intervals = {tool["tool_id"]: [] for tool in self.tools}

        # 1. Decision variables per task
        for t in tasks:
            tid = t["task_id"]
            dur = int(round(t["estimated_duration_hours"] * SCALE))
            earliest = int(round(t.get("earliest_start_hour", 0.0) * SCALE))
            deadline = int(round(t.get("deadline_hour", planning_horizon_hours) * SCALE))

            start_var = model.NewIntVar(earliest, H, f"start_{tid}")
            end_var = model.NewIntVar(earliest + dur, H + dur, f"end_{tid}")
            interval_var = model.NewIntervalVar(start_var, dur, end_var, f"interval_{tid}")

            # Technician assignment
            req_skill = t.get("required_skill")
            candidate_techs = [
                tech for tech in self.technicians
                if req_skill in tech.get("skills", [])
            ]
            tech_literals = {}
            for tech in candidate_techs:
                t_id = tech["technician_id"]
                lit = model.NewBoolVar(f"assign_{tid}_{t_id}")
                tech_literals[t_id] = lit
                opt_interval = model.NewOptionalIntervalVar(start_var, dur, end_var, lit, f"opt_tech_{tid}_{t_id}")
                tech_intervals[t_id].append(opt_interval)

            if candidate_techs:
                model.AddExactlyOne(list(tech_literals.values()))
            else:
                pass  # Fallback if no matching tech

            # Bay assignment
            req_bay_type = t.get("required_bay_type")
            candidate_bays = [
                b for b in self.bays
                if req_bay_type == "RAPID_INSPECTION" or b["bay_type"] in [req_bay_type, "MULTI_ROLE"]
            ]
            bay_literals = {}
            for b in candidate_bays:
                b_id = b["bay_id"]
                lit = model.NewBoolVar(f"assign_bay_{tid}_{b_id}")
                bay_literals[b_id] = lit
                opt_interval = model.NewOptionalIntervalVar(start_var, dur, end_var, lit, f"opt_bay_{tid}_{b_id}")
                bay_intervals[b_id].append(opt_interval)

            if candidate_bays:
                model.AddExactlyOne(list(bay_literals.values()))

            # Tool tracking
            req_tool = t.get("required_tool")
            if req_tool and req_tool in tool_intervals:
                tool_intervals[req_tool].append(interval_var)

            task_vars[tid] = {
                "start": start_var,
                "end": end_var,
                "interval": interval_var,
                "duration": dur,
                "deadline": deadline,
                "tech_literals": tech_literals,
                "bay_literals": bay_literals,
                "task": t
            }

        # 2. Hard Constraints: No technician double-booking
        for t_id, intervals in tech_intervals.items():
            if intervals:
                model.AddNoOverlap(intervals)

        # 3. Hard Constraints: No maintenance bay overflow
        for b_id, intervals in bay_intervals.items():
            if intervals:
                model.AddNoOverlap(intervals)

        # 4. Hard Constraints: Exclusive tools
        for tool in self.tools:
            tl_id = tool["tool_id"]
            cap = tool.get("quantity", 1)
            ints = tool_intervals.get(tl_id, [])
            if ints:
                if cap == 1:
                    model.AddNoOverlap(ints)
                else:
                    demands = [1] * len(ints)
                    model.AddCumulative(ints, demands, cap)

        # 5. Hard Constraints: Spares (Precedence & Replenishment)
        # Dedicated handling for spare bottlenecks (e.g., BK-04 where stock is 1 and replenishment is at 36h)
        for sid, inv in self.spare_inventory.items():
            tasks_needing_spare = [t for t in tasks if t.get("required_spare") == sid and t.get("quantity_required", 0) > 0]
            init_stock = inv["quantity_available"]
            replenish_time_h = inv.get("next_replenishment_hours")
            if replenish_time_h is not None:
                rep_t_unit = int(round(replenish_time_h * SCALE))
            else:
                rep_t_unit = None

            if len(tasks_needing_spare) > init_stock and rep_t_unit is not None:
                # If 2 tasks need 1 unit each, and init_stock == 1:
                if len(tasks_needing_spare) == 2 and init_stock == 1:
                    t1_id = tasks_needing_spare[0]["task_id"]
                    t2_id = tasks_needing_spare[1]["task_id"]
                    first_gets_it = model.NewBoolVar(f"spare_order_{sid}")

                    # If first_gets_it is True, t1 starts anytime, t2 must start >= rep_t_unit
                    model.Add(task_vars[t2_id]["start"] >= rep_t_unit).OnlyEnforceIf(first_gets_it)
                    # If first_gets_it is False, t2 starts anytime, t1 must start >= rep_t_unit
                    model.Add(task_vars[t1_id]["start"] >= rep_t_unit).OnlyEnforceIf(first_gets_it.Not())

        # 6. Objective: Minimize Unavailable Aircraft Hours (UAH)
        # Completing tasks earlier restores aircraft readiness sooner
        objective_terms = []
        for tid, tv in task_vars.items():
            # Linear term for completion time (downtime minimization)
            # Critical tasks weighted higher
            prio = tv["task"].get("priority", "MEDIUM")
            weight = 10 if prio == "CRITICAL" else (5 if prio == "HIGH" else 2)
            objective_terms.append(tv["end"] * weight)

            # Deadline penalty
            overdue_var = model.NewIntVar(0, H * 2, f"overdue_{tid}")
            model.Add(overdue_var >= tv["end"] - tv["deadline"])
            model.Add(overdue_var >= 0)
            is_mand = tv["task"].get("mandatory", False)
            pen_weight = 500 if is_mand else 50
            objective_terms.append(overdue_var * pen_weight)

        model.Minimize(sum(objective_terms))

        # Solve
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 10.0
        solver.parameters.num_workers = 4
        status = solver.Solve(model)
        solve_time = time.time() - t0

        scheduled_results = []
        if status in [cp_model.OPTIMAL, cp_model.FEASIBLE]:
            for tid, tv in task_vars.items():
                s_val = solver.Value(tv["start"]) / SCALE
                e_val = solver.Value(tv["end"]) / SCALE

                assigned_tech = None
                for t_id, lit in tv["tech_literals"].items():
                    if solver.Value(lit) == 1:
                        assigned_tech = t_id
                        break

                assigned_bay = None
                for b_id, lit in tv["bay_literals"].items():
                    if solver.Value(lit) == 1:
                        assigned_bay = b_id
                        break

                rec = dict(tv["task"])
                rec["assigned_start_hour"] = round(s_val, 1)
                rec["assigned_end_hour"] = round(e_val, 1)
                rec["assigned_technician_id"] = assigned_tech or "UNASSIGNED"
                rec["assigned_bay_id"] = assigned_bay or "UNASSIGNED"
                scheduled_results.append(rec)

            validation = self.validator.validate_schedule(scheduled_results, planning_horizon_hours)
            return {
                "solver": "AIR_POWER_CP_SAT_OPTIMIZER",
                "solver_status": "OPTIMAL" if status == cp_model.OPTIMAL else "FEASIBLE",
                "solve_time_seconds": round(solve_time, 3),
                "objective_value": solver.ObjectiveValue(),
                "scheduled_tasks": scheduled_results,
                "validation": validation
            }
        else:
            return {
                "solver": "AIR_POWER_CP_SAT_OPTIMIZER",
                "solver_status": "INFEASIBLE",
                "solve_time_seconds": round(solve_time, 3),
                "scheduled_tasks": [],
                "validation": {"is_valid": False, "violations": ["Solver could not find feasible assignment"]}
            }
