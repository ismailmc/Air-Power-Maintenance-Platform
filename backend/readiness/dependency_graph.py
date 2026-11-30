"""
Readiness Dependency Graph (NetworkX).
Connects: Component Health -> Maintenance Task -> Required Spares, Technicians, Bays, Tools -> Availability.
"""
import networkx as nx
from typing import Dict, Any, List

class ReadinessDependencyGraph:
    def __init__(self):
        self.graph = nx.DiGraph()

    def build_from_scenario(self, tasks: List[Dict[str, Any]], aircraft_list: List[Dict[str, Any]]) -> Dict[str, Any]:
        self.graph.clear()

        # Add root fleet node
        self.graph.add_node("FLEET_READINESS", type="FLEET_AVAILABILITY", label="Fleet Readiness Target")

        for ac in aircraft_list:
            ac_id = ac["aircraft_id"]
            self.graph.add_node(ac_id, type="AIRCRAFT", label=f"Aircraft {ac_id}", status=ac["availability_status"])
            self.graph.add_edge(ac_id, "FLEET_READINESS", relationship="CONTRIBUTES_TO")

        for t in tasks:
            task_id = t["task_id"]
            ac_id = t["aircraft_id"]
            self.graph.add_node(task_id, type="TASK", label=t["task_name"], priority=t["priority"], duration=t["estimated_duration_hours"])
            self.graph.add_edge(task_id, ac_id, relationship="BLOCKS_RECOVERY")

            # Resource dependencies
            if t.get("required_spare"):
                sp_id = f"SPARE_{t['required_spare']}"
                self.graph.add_node(sp_id, type="SPARE", label=f"Spare {t['required_spare']}")
                self.graph.add_edge(sp_id, task_id, relationship="REQUIRED_BY")

            if t.get("required_skill"):
                sk_id = f"SKILL_{t['required_skill']}"
                self.graph.add_node(sk_id, type="SKILL", label=f"Skill {t['required_skill']}")
                self.graph.add_edge(sk_id, task_id, relationship="QUALIFICATION_FOR")

            if t.get("required_bay_type"):
                bay_id = f"BAY_{t['required_bay_type']}"
                self.graph.add_node(bay_id, type="BAY_TYPE", label=f"Bay {t['required_bay_type']}")
                self.graph.add_edge(bay_id, task_id, relationship="HOSTED_IN")

            if t.get("required_tool"):
                tool_id = f"TOOL_{t['required_tool']}"
                self.graph.add_node(tool_id, type="TOOL", label=f"Tool {t['required_tool']}")
                self.graph.add_edge(tool_id, task_id, relationship="ALLOCATED_TO")

        return {
            "node_count": self.graph.number_of_nodes(),
            "edge_count": self.graph.number_of_edges(),
            "nodes": [{"id": n, **self.graph.nodes[n]} for n in self.graph.nodes],
            "edges": [{"from": u, "to": v, **self.graph.edges[u, v]} for u, v in self.graph.edges]
        }
