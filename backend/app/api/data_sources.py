"""Data Fabric Integration & Provenance API Router."""
from fastapi import APIRouter
from backend.integrations.cache_manager import CacheManager
from backend.integrations.provenance import ProvenanceManager

router = APIRouter(prefix="/api/data-sources", tags=["Data Sources"])
cache_mgr = CacheManager()
prov_mgr = ProvenanceManager()

@router.get("/status")
def get_data_fabric_status():
    return cache_mgr.get_status()

@router.get("/provenance-manifest")
def get_provenance_manifest():
    return prov_mgr.get_manifest()
