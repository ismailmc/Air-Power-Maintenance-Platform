"""
DGCA India Civil Aviation Safety & Fleet Statistics Adapter
"""
import os
import json
from typing import Dict, Any

class DgcaIndiaAdapter:
    def __init__(self, data_path: str = "/home/ismail/Documents/SIH_IDEA_5/data/cache/dgca_india/dgca_fleet_safety_summary.json"):
        self.data_path = data_path

    def load_data(self) -> Dict[str, Any]:
        if not os.path.exists(self.data_path):
            raise FileNotFoundError(f"DGCA data file missing: {self.data_path}")
        with open(self.data_path, "r") as f:
            return json.load(f)

    def get_defect_distribution(self) -> Dict[str, float]:
        data = self.load_data()
        return data.get("subsystem_defect_distribution_pct", {})
