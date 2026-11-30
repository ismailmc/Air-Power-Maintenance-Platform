"""
Air Power Core Domain Entity Models (SQLAlchemy ORM)
Normalized entities for aircraft, subsystems, telemetry, technical records,
maintenance tasks, spares, technicians, bays, tools, predictions, and scenarios.
"""
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class AircraftModel(Base):
    __tablename__ = "aircraft"

    aircraft_id = Column(String(32), primary_key=True)  # A001..A020
    aircraft_type = Column(String(32), nullable=False)  # TYPE-A, TYPE-B, TYPE-C
    commissioned_year = Column(Integer, nullable=False)
    flight_hours = Column(Float, nullable=False, default=0.0)
    flight_cycles = Column(Integer, nullable=False, default=0)
    recent_utilization_hrs_per_day = Column(Float, default=2.4)
    current_location = Column(String(64), nullable=False, default="BASE_NORTH_AMB")
    current_status = Column(String(32), nullable=False, default="AVAILABLE")  # AVAILABLE, MAINTENANCE, GROUNDED, AT_RISK
    availability_status = Column(String(32), nullable=False, default="AVAILABLE")
    grounding_reason = Column(String(128), nullable=True)
    scenario_id = Column(String(64), nullable=False, default="SIH-DEMO-01")
    last_updated = Column(String(64), nullable=False)

    components = relationship("ComponentModel", back_populates="aircraft", cascade="all, delete-orphan")
    tasks = relationship("MaintenanceTaskModel", back_populates="aircraft", cascade="all, delete-orphan")
    technical_logs = relationship("TechnicalLogModel", back_populates="aircraft", cascade="all, delete-orphan")

class ComponentModel(Base):
    __tablename__ = "components"

    component_id = Column(String(64), primary_key=True)
    aircraft_id = Column(String(32), ForeignKey("aircraft.aircraft_id"), nullable=False)
    component_type = Column(String(32), nullable=False)  # PROPULSION, HYDRAULIC, AVIONICS, LANDING_GEAR, ELECTRICAL
    component_name = Column(String(64), nullable=False)
    operating_hours = Column(Float, nullable=False, default=0.0)
    operating_cycles = Column(Integer, nullable=False, default=0)
    installation_date = Column(String(32), nullable=False)
    rated_life_hours = Column(Float, nullable=False, default=500.0)
    criticality = Column(String(16), nullable=False, default="CRITICAL")  # CRITICAL, ESSENTIAL, STANDARD
    current_health_state = Column(String(32), nullable=False, default="HEALTHY")  # HEALTHY, DEGRADING, DEFECTIVE
    health_index_pct = Column(Float, nullable=False, default=100.0)
    predicted_rul_hours = Column(Float, nullable=True)

    aircraft = relationship("AircraftModel", back_populates="components")

class TechnicalLogModel(Base):
    __tablename__ = "technical_logs"

    log_id = Column(String(64), primary_key=True)
    aircraft_id = Column(String(32), ForeignKey("aircraft.aircraft_id"), nullable=False)
    component_type = Column(String(32), nullable=False)
    timestamp = Column(String(32), nullable=False)
    record_type = Column(String(32), nullable=False)  # PILOT_DEBRIEF, PREFLIGHT_INSPECTION, SCHEDULED_CHECK, SENSOR_EXCURSION
    description = Column(Text, nullable=False)
    reported_by_alias = Column(String(64), nullable=False)
    severity = Column(String(16), nullable=False, default="LOW")  # LOW, MEDIUM, HIGH, CRITICAL
    maintenance_reference = Column(String(64), nullable=True)
    source_type = Column(String(32), default="SYNTHETIC OPERATIONAL SCENARIO DATA")

    aircraft = relationship("AircraftModel", back_populates="technical_logs")

class SpareModel(Base):
    __tablename__ = "spares"

    spare_id = Column(String(32), primary_key=True)  # BK-04, etc.
    spare_name = Column(String(64), nullable=False)
    component_family = Column(String(32), nullable=False)
    criticality = Column(String(16), nullable=False, default="CRITICAL")
    lead_time_hours = Column(Float, nullable=False, default=24.0)
    repairable = Column(Boolean, default=True)

class SpareInventoryModel(Base):
    __tablename__ = "spare_inventory"

    inventory_id = Column(String(64), primary_key=True)
    location_id = Column(String(64), nullable=False, default="BASE_NORTH_AMB")
    spare_id = Column(String(32), ForeignKey("spares.spare_id"), nullable=False)
    quantity_available = Column(Integer, nullable=False, default=0)
    quantity_reserved = Column(Integer, nullable=False, default=0)
    next_replenishment_hours = Column(Float, nullable=True)
    next_replenishment_qty = Column(Integer, nullable=True, default=0)

class TechnicianModel(Base):
    __tablename__ = "technicians"

    technician_id = Column(String(32), primary_key=True)  # TECH-01..TECH-10
    alias = Column(String(64), nullable=False)
    location = Column(String(64), nullable=False, default="BASE_NORTH_AMB")
    shift_start_hour = Column(Float, nullable=False, default=0.0)
    shift_end_hour = Column(Float, nullable=False, default=72.0)
    available = Column(Boolean, default=True)
    skills = Column(JSON, nullable=False)  # list of skill strings: ["PROPULSION_L2", ...]

class MaintenanceBayModel(Base):
    __tablename__ = "maintenance_bays"

    bay_id = Column(String(32), primary_key=True)  # BAY-01, BAY-02, BAY-03
    bay_name = Column(String(64), nullable=False)
    bay_type = Column(String(32), nullable=False)  # HEAVY_PROPULSION, MULTI_ROLE, RAPID_INSPECTION
    location = Column(String(64), nullable=False, default="BASE_NORTH_AMB")
    capacity = Column(Integer, nullable=False, default=1)
    status = Column(String(32), nullable=False, default="OPERATIONAL")

class ToolModel(Base):
    __tablename__ = "tools"

    tool_id = Column(String(32), primary_key=True)  # TOOL-DIAG-01, etc.
    tool_name = Column(String(64), nullable=False)
    tool_type = Column(String(32), nullable=False)
    location = Column(String(64), nullable=False, default="BASE_NORTH_AMB")
    quantity = Column(Integer, nullable=False, default=1)
    available = Column(Boolean, default=True)

class MaintenanceTaskModel(Base):
    __tablename__ = "maintenance_tasks"

    task_id = Column(String(64), primary_key=True)
    aircraft_id = Column(String(32), ForeignKey("aircraft.aircraft_id"), nullable=False)
    component_type = Column(String(32), nullable=False)
    task_name = Column(String(128), nullable=False)
    priority = Column(String(16), nullable=False, default="MEDIUM")  # CRITICAL, HIGH, MEDIUM, LOW
    estimated_duration_hours = Column(Float, nullable=False, default=4.0)
    earliest_start_hour = Column(Float, nullable=False, default=0.0)
    deadline_hour = Column(Float, nullable=False, default=72.0)
    mandatory = Column(Boolean, nullable=False, default=False)
    required_skill = Column(String(32), nullable=False)
    required_bay_type = Column(String(32), nullable=False)
    required_tool = Column(String(32), nullable=True)
    required_spare = Column(String(32), nullable=True)
    quantity_required = Column(Integer, default=0)
    trigger_type = Column(String(32), nullable=False)  # RUL_PREDICTION, SCHEDULED, INSPECTION, MANDATORY, FAULT
    prediction_id = Column(String(64), nullable=True)
    status = Column(String(32), nullable=False, default="PENDING")  # PENDING, SCHEDULED, IN_PROGRESS, COMPLETED

    # Assigned schedule fields (computed by optimizer)
    assigned_start_hour = Column(Float, nullable=True)
    assigned_end_hour = Column(Float, nullable=True)
    assigned_technician_id = Column(String(32), nullable=True)
    assigned_bay_id = Column(String(32), nullable=True)

    aircraft = relationship("AircraftModel", back_populates="tasks")

class ScenarioModel(Base):
    __tablename__ = "scenarios"

    scenario_id = Column(String(64), primary_key=True)  # SIH-DEMO-01
    scenario_version = Column(Integer, primary_key=True, default=14)
    description = Column(Text, nullable=False)
    planning_horizon_hours = Column(Integer, default=72)
    created_at = Column(String(64), nullable=False)
    active = Column(Boolean, default=True)
    disruptions = Column(JSON, default=list)
