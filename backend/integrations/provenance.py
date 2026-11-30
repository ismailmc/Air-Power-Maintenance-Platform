"""
Air Power Unified Maintenance Data Fabric: Provenance Management
Problem Statement: SIH26249 | Product: AIR POWER
"""
import os
import json
import hashlib
from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
from pydantic import BaseModel, Field

class DataSourceProvenance(BaseModel):
    source_id: str
    source_name: str
    source_organization: str
    source_url: Optional[str] = "local://airpower/system"
    source_type: str  # PUBLIC GOVERNMENT DATA, PUBLIC GOVERNMENT RESEARCH DATA, SYNTHETIC OPERATIONAL SCENARIO DATA, DERIVED MODEL OUTPUT
    retrieved_at: str
    dataset_version: str
    checksum: Optional[str] = None
    files: Optional[Dict[str, Any]] = None
    license_or_usage_note: str
    real_or_synthetic: str
    schema_version: str
    notes: str
    status: str = "CACHED"

class MLModelProvenance(BaseModel):
    model_id: str
    model_version: str
    input_snapshot: str
    source_dataset: str
    scenario_id: str
    data_snapshot_id: str
    generated_at: str
    metrics: Dict[str, float]
    features_used: List[str]

class OptimizationRunProvenance(BaseModel):
    scenario_id: str
    scenario_version: int
    data_snapshot_id: str
    prediction_snapshot_id: str
    optimizer_version: str
    planning_horizon_hours: int
    generated_at: str
    solver_status: str
    objective_value: float
    total_unavailable_aircraft_hours: float
    validation_status: str

class ProvenanceManager:
    def __init__(self, manifest_path: str = "/home/ismail/Documents/SIH_IDEA_5/data/provenance_manifest.json"):
        self.manifest_path = manifest_path
        self._manifest_cache: Optional[Dict[str, Any]] = None

    def get_manifest(self) -> Dict[str, Any]:
        if not os.path.exists(self.manifest_path):
            raise FileNotFoundError(f"Provenance manifest not found at {self.manifest_path}")
        with open(self.manifest_path, "r") as f:
            self._manifest_cache = json.load(f)
        return self._manifest_cache

    def list_sources(self) -> List[DataSourceProvenance]:
        manifest = self.get_manifest()
        sources = []
        for src in manifest.get("sources", []):
            sources.append(DataSourceProvenance(**src))
        return sources

    def get_source(self, source_id: str) -> Optional[DataSourceProvenance]:
        for src in self.list_sources():
            if src.source_id == source_id:
                return src
        return None

    def compute_sha256(self, filepath: str) -> str:
        if not os.path.exists(filepath):
            raise FileNotFoundError(f"File not found: {filepath}")
        hasher = hashlib.sha256()
        with open(filepath, "rb") as f:
            while chunk := f.read(65536):
                hasher.update(chunk)
        return hasher.hexdigest()
