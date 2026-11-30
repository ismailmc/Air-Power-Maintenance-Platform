"""
Test suite for Air Power Data Fabric: Provenance, NASA C-MAPSS Ingestion, DGCA & IMD Adapters.
"""
import os
import pytest
from backend.integrations.provenance import ProvenanceManager
from backend.integrations.cache_manager import CacheManager
from backend.integrations.nasa_cmapss import NasaCmapssLoader
from backend.integrations.dgca_gov_india import DgcaIndiaAdapter
from backend.integrations.imd_weather import ImdWeatherAdapter

def test_provenance_manifest_structure():
    pm = ProvenanceManager()
    manifest = pm.get_manifest()
    assert manifest["platform_name"] == "AIR POWER"
    assert manifest["problem_statement_id"] == "SIH26249"
    sources = pm.list_sources()
    assert len(sources) >= 4
    source_ids = [s.source_id for s in sources]
    assert "NASA_PCOE_CMAPSS_FD001" in source_ids
    assert "DGCA_INDIA_STATS_2024" in source_ids
    assert "IMD_AIRBASE_WEATHER_2026" in source_ids
    assert "SYNTHETIC_SIH_DEMO_FLEET_01" in source_ids

def test_cache_manager_offline_status():
    cm = CacheManager()
    status = cm.get_status()
    assert status["offline_mode_active"] is True
    assert status["external_internet_required"] is False
    assert len(status["sources"]) >= 4
    for src in status["sources"]:
        assert src["status"] == "CACHED"
        assert src["checksum_verified"] is True

def test_nasa_cmapss_actual_unit_ids():
    loader = NasaCmapssLoader()
    unit_info = loader.get_actual_unit_ids()
    train_units = unit_info["train_unit_ids"]
    test_units = unit_info["test_unit_ids"]
    
    # Verify no assumption, actual inspection
    assert len(train_units) == 100
    assert len(test_units) == 100
    assert unit_info["train_row_count"] == 20631
    assert unit_info["test_row_count"] == 13096

def test_dgca_and_imd_adapters():
    dgca = DgcaIndiaAdapter()
    defects = dgca.get_defect_distribution()
    assert "propulsion_and_powerplant" in defects
    assert defects["propulsion_and_powerplant"] > 30.0

    imd = ImdWeatherAdapter()
    ambala = imd.get_airbase_conditions("BASE_NORTH_AMB")
    assert ambala["location_alias"] == "Base North-1 (Ambala Sector)"
    assert ambala["maintenance_impact_factor"] > 0
