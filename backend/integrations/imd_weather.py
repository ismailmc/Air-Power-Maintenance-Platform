"""
IMD (India Meteorological Department) Weather Context Adapter
"""
import os
import json
from typing import Dict, Any

class ImdWeatherAdapter:
    def __init__(self, data_path: str = "/home/ismail/Documents/SIH_IDEA_5/data/cache/imd_weather/imd_airbase_conditions.json"):
        self.data_path = data_path

    def load_data(self) -> Dict[str, Any]:
        if not os.path.exists(self.data_path):
            raise FileNotFoundError(f"IMD data file missing: {self.data_path}")
        with open(self.data_path, "r") as f:
            return json.load(f)

    def get_airbase_conditions(self, base_id: str = "BASE_NORTH_AMB") -> Dict[str, Any]:
        data = self.load_data()
        bases = data.get("regional_airbases_weather_context", {})
        return bases.get(base_id, {})
