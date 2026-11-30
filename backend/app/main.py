"""
Air Power: AI-Driven Predictive Maintenance & Fleet Availability Platform.
SIH 2026 Problem Statement ID: SIH26249 (Ministry of Defence).
FastAPI Master Application.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database.connection import init_db, SessionLocal
from backend.app.database.models import AircraftModel
from backend.app.database.seed_data import populate_seed_data
from backend.app.api import (
    fleet, aircraft, predictions, maintenance,
    resources, optimization, feasibility, scenarios,
    data_sources, reports
)

app = FastAPI(
    title="AIR POWER: Predictive Maintenance & Fleet Availability Platform",
    description="Smart India Hackathon 2026 prototype for SIH26249 (Ministry of Defence).",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all domain routers
app.include_router(fleet.router)
app.include_router(aircraft.router)
app.include_router(predictions.router)
app.include_router(maintenance.router)
app.include_router(resources.router)
app.include_router(optimization.router)
app.include_router(feasibility.router)
app.include_router(scenarios.router)
app.include_router(data_sources.router)
app.include_router(reports.router)

@app.on_event("startup")
def on_startup():
    init_db()
    session = SessionLocal()
    # Check if database is populated
    count = session.query(AircraftModel).count()
    if count == 0:
        populate_seed_data(session)
    session.close()

@app.get("/api/health")
def health_check():
    return {
        "status": "OPERATIONAL",
        "platform": "AIR POWER",
        "problem_statement": "SIH26249",
        "mode": "OFFLINE_FIRST_CACHE_VALIDATED",
        "system_time": "2026-10-02T12:00:00Z"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
