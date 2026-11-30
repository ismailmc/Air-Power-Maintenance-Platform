"""
Air Power Demonstrator Fleet Seed Data: SIH-DEMO-01.
Strictly 20 fictional aircraft (A001..A020), 5 subsystem groups, 10 technicians,
3 maintenance bays, 6 tool classes, 20 spares (with BK-04 bottleneck).
All data explicitly labeled SYNTHETIC OPERATIONAL SCENARIO DATA.
"""
from datetime import datetime, timezone
from backend.app.database.connection import SessionLocal, init_db
from backend.app.database.models import (
    AircraftModel, ComponentModel, TechnicalLogModel, SpareModel,
    SpareInventoryModel, TechnicianModel, MaintenanceBayModel, ToolModel,
    MaintenanceTaskModel, ScenarioModel
)

def populate_seed_data(session=None):
    if session is None:
        init_db()
        session = SessionLocal()

    # Clear existing records
    session.query(MaintenanceTaskModel).delete()
    session.query(TechnicalLogModel).delete()
    session.query(ComponentModel).delete()
    session.query(AircraftModel).delete()
    session.query(SpareInventoryModel).delete()
    session.query(SpareModel).delete()
    session.query(TechnicianModel).delete()
    session.query(MaintenanceBayModel).delete()
    session.query(ToolModel).delete()
    session.query(ScenarioModel).delete()

    timestamp_now = "2026-10-02T12:00:00Z"

    # 1. Base Scenario
    scenario = ScenarioModel(
        scenario_id="SIH-DEMO-01",
        scenario_version=14,
        description="Air Power Canonical Hackathon Demonstrator: 20 Aircraft, 72-Hour Horizon, Deliberate BK-04 & Propulsion Specialist Resource Bottleneck.",
        planning_horizon_hours=72,
        created_at=timestamp_now,
        active=True,
        disruptions=[]
    )
    session.add(scenario)

    # 2. Maintenance Bays (3 Bays)
    bays = [
        MaintenanceBayModel(bay_id="BAY-01", bay_name="Bay 1 - Heavy Propulsion", bay_type="HEAVY_PROPULSION", location="BASE_NORTH_AMB", capacity=1, status="OPERATIONAL"),
        MaintenanceBayModel(bay_id="BAY-02", bay_name="Bay 2 - Multi-Role Airframe", bay_type="MULTI_ROLE", location="BASE_NORTH_AMB", capacity=1, status="OPERATIONAL"),
        MaintenanceBayModel(bay_id="BAY-03", bay_name="Bay 3 - Fast Turnaround Inspection", bay_type="RAPID_INSPECTION", location="BASE_NORTH_AMB", capacity=1, status="OPERATIONAL"),
    ]
    session.add_all(bays)

    # 3. Constrained Tools (6 Classes)
    tools = [
        ToolModel(tool_id="TOOL-DIAG-01", tool_name="Turbofan Borescope & Vibration Rig", tool_type="DIAGNOSTIC", location="BASE_NORTH_AMB", quantity=1, available=True),
        ToolModel(tool_id="TOOL-HYDR-01", tool_name="Hydraulic System Pressure Diagnostic Cart", tool_type="HYDRAULIC_RIG", location="BASE_NORTH_AMB", quantity=1, available=True),
        ToolModel(tool_id="TOOL-AVIO-01", tool_name="Avionics MIL-STD-1553 Bus Analyzer", tool_type="AVIONICS_RIG", location="BASE_NORTH_AMB", quantity=2, available=True),
        ToolModel(tool_id="TOOL-GEAR-01", tool_name="Hydraulic Airframe Jack & Rigging Set", tool_type="MECHANICAL_JACK", location="BASE_NORTH_AMB", quantity=1, available=True),
        ToolModel(tool_id="TOOL-ELEC-01", tool_name="Auxiliary Power Generator Load Bank", tool_type="ELECTRICAL_CART", location="BASE_NORTH_AMB", quantity=1, available=True),
        ToolModel(tool_id="TOOL-INSP-01", tool_name="NDT Ultrasonic Phased-Array Scanner", tool_type="NDT_SCANNER", location="BASE_NORTH_AMB", quantity=1, available=True),
    ]
    session.add_all(tools)

    # 4. Technicians (10 Specialists, deliberate propulsion specialist bottleneck: only TECH-01 has PROPULSION_L2)
    technicians = [
        TechnicianModel(technician_id="TECH-01", alias="Sgt. V. Sharma (Lead Propulsion)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["PROPULSION_L2", "GENERAL_INSPECTION"]),
        TechnicianModel(technician_id="TECH-02", alias="Cpl. A. Nair (Hydraulics & Controls)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["HYDRAULICS_L2", "GENERAL_INSPECTION"]),
        TechnicianModel(technician_id="TECH-03", alias="Sgt. R. Iyer (Avionics & Radar)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["AVIONICS_L2", "ELECTRICAL"]),
        TechnicianModel(technician_id="TECH-04", alias="Cpl. D. Singh (Landing Gear & Structure)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["LANDING_GEAR", "GENERAL_INSPECTION"]),
        TechnicianModel(technician_id="TECH-05", alias="Sgt. M. Khan (Electrical Power)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["ELECTRICAL", "AVIONICS_L2"]),
        TechnicianModel(technician_id="TECH-06", alias="WO S. Bannerjee (Airframe & NDT)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["GENERAL_INSPECTION", "LANDING_GEAR"]),
        TechnicianModel(technician_id="TECH-07", alias="Cpl. T. Roy (Flight Systems)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["HYDRAULICS_L2", "GENERAL_INSPECTION"]),
        TechnicianModel(technician_id="TECH-08", alias="Cpl. K. Patel (Avionics Specialist)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["AVIONICS_L2"]),
        TechnicianModel(technician_id="TECH-09", alias="Cpl. B. Das (Power Distribution)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["ELECTRICAL", "GENERAL_INSPECTION"]),
        TechnicianModel(technician_id="TECH-10", alias="Cpl. H. Verma (Mechanical Assembly)", location="BASE_NORTH_AMB", shift_start_hour=0.0, shift_end_hour=72.0, available=True, skills=["LANDING_GEAR"]),
    ]
    session.add_all(technicians)

    # 5. Spares & Inventories (Deliberate bottleneck: BK-04 has only 1 unit on hand, replenishment at +36h)
    spares = [
        SpareModel(spare_id="BK-04", spare_name="Turbofan Compressor Bearing & Seal Kit", component_family="PROPULSION", criticality="CRITICAL", lead_time_hours=36.0, repairable=True),
        SpareModel(spare_id="HYD-PUMP-02", spare_name="Engine-Driven Hydraulic Pump Module", component_family="HYDRAULIC", criticality="CRITICAL", lead_time_hours=18.0, repairable=True),
        SpareModel(spare_id="AV-BUS-01", spare_name="MIL-STD-1553 Mission Bus Controller Card", component_family="AVIONICS", criticality="ESSENTIAL", lead_time_hours=12.0, repairable=False),
        SpareModel(spare_id="LG-ACT-01", spare_name="Main Landing Gear Retract Cylinder", component_family="LANDING_GEAR", criticality="CRITICAL", lead_time_hours=24.0, repairable=True),
        SpareModel(spare_id="ELEC-GEN-03", spare_name="Integrated 40kVA Starter Generator", component_family="ELECTRICAL", criticality="CRITICAL", lead_time_hours=24.0, repairable=True),
        SpareModel(spare_id="FLT-SEAL-09", spare_name="Actuator Dynamic O-Ring Seal Kit", component_family="HYDRAULIC", criticality="STANDARD", lead_time_hours=6.0, repairable=False),
        SpareModel(spare_id="RAD-TX-04", spare_name="Radar RF Power Output Amplifier", component_family="AVIONICS", criticality="CRITICAL", lead_time_hours=48.0, repairable=True),
        SpareModel(spare_id="BRAKE-DISC-02", spare_name="Carbon Composite Brake Rotor Assembly", component_family="LANDING_GEAR", criticality="ESSENTIAL", lead_time_hours=16.0, repairable=False),
        SpareModel(spare_id="IGN-PLUG-01", spare_name="High-Energy Turbofan Igniter Plug Set", component_family="PROPULSION", criticality="STANDARD", lead_time_hours=8.0, repairable=False),
        SpareModel(spare_id="BAT-LITH-02", spare_name="28V 40Ah Emergency Lithium Battery Pack", component_family="ELECTRICAL", criticality="ESSENTIAL", lead_time_hours=12.0, repairable=False)
    ]
    session.add_all(spares)

    inventories = [
        SpareInventoryModel(inventory_id="INV-BK-04", location_id="BASE_NORTH_AMB", spare_id="BK-04", quantity_available=1, quantity_reserved=0, next_replenishment_hours=36.0, next_replenishment_qty=2),
        SpareInventoryModel(inventory_id="INV-HYD-02", location_id="BASE_NORTH_AMB", spare_id="HYD-PUMP-02", quantity_available=1, quantity_reserved=0, next_replenishment_hours=18.0, next_replenishment_qty=2),
        SpareInventoryModel(inventory_id="INV-AV-01", location_id="BASE_NORTH_AMB", spare_id="AV-BUS-01", quantity_available=3, quantity_reserved=0, next_replenishment_hours=48.0, next_replenishment_qty=3),
        SpareInventoryModel(inventory_id="INV-LG-01", location_id="BASE_NORTH_AMB", spare_id="LG-ACT-01", quantity_available=1, quantity_reserved=0, next_replenishment_hours=24.0, next_replenishment_qty=1),
        SpareInventoryModel(inventory_id="INV-EL-03", location_id="BASE_NORTH_AMB", spare_id="ELEC-GEN-03", quantity_available=2, quantity_reserved=0, next_replenishment_hours=24.0, next_replenishment_qty=2),
        SpareInventoryModel(inventory_id="INV-SEAL-09", location_id="BASE_NORTH_AMB", spare_id="FLT-SEAL-09", quantity_available=8, quantity_reserved=0, next_replenishment_hours=12.0, next_replenishment_qty=10),
        SpareInventoryModel(inventory_id="INV-RAD-04", location_id="BASE_NORTH_AMB", spare_id="RAD-TX-04", quantity_available=1, quantity_reserved=0, next_replenishment_hours=48.0, next_replenishment_qty=1),
        SpareInventoryModel(inventory_id="INV-BRK-02", location_id="BASE_NORTH_AMB", spare_id="BRAKE-DISC-02", quantity_available=4, quantity_reserved=0, next_replenishment_hours=24.0, next_replenishment_qty=4),
        SpareInventoryModel(inventory_id="INV-IGN-01", location_id="BASE_NORTH_AMB", spare_id="IGN-PLUG-01", quantity_available=6, quantity_reserved=0, next_replenishment_hours=12.0, next_replenishment_qty=6),
        SpareInventoryModel(inventory_id="INV-BAT-02", location_id="BASE_NORTH_AMB", spare_id="BAT-LITH-02", quantity_available=3, quantity_reserved=0, next_replenishment_hours=36.0, next_replenishment_qty=2)
    ]
    session.add_all(inventories)

    # 6. Demonstrator Fleet (20 Aircraft: A001..A020)
    # Initial: 13 Available, 7 Unavailable -> Availability = 65%
    fleet_configs = [
        ("A001", "TYPE-A", 2018, 1420.5, 980, "AVAILABLE", "AVAILABLE", None),
        ("A002", "TYPE-A", 2019, 1150.0, 810, "AVAILABLE", "AVAILABLE", None),
        ("A003", "TYPE-B", 2017, 1840.2, 1220, "AVAILABLE", "AVAILABLE", None),
        ("A004", "TYPE-B", 2020, 890.4, 620, "AVAILABLE", "AVAILABLE", None),
        ("A005", "TYPE-C", 2021, 640.0, 480, "AVAILABLE", "AVAILABLE", None),
        ("A006", "TYPE-C", 2021, 710.5, 510, "AVAILABLE", "AVAILABLE", None),
        ("A007", "TYPE-A", 2018, 1310.0, 930, "AVAILABLE", "AVAILABLE", None),
        ("A008", "TYPE-A", 2019, 1260.0, 890, "MAINTENANCE", "SCHEDULED_MAINTENANCE", "Scheduled propulsion phase check due at +24h"),
        ("A009", "TYPE-B", 2020, 940.0, 680, "AVAILABLE", "AVAILABLE", None),
        ("A010", "TYPE-C", 2022, 420.0, 310, "AVAILABLE", "AVAILABLE", None),
        ("A011", "TYPE-A", 2018, 1500.5, 1050, "AVAILABLE", "AVAILABLE", None),
        ("A012", "TYPE-A", 2017, 1920.0, 1340, "MAINTENANCE", "SCHEDULED_MAINTENANCE", "Major scheduled propulsion overhaul competing for BK-04 and Bay 1/2"),
        ("A013", "TYPE-B", 2019, 1180.0, 840, "AVAILABLE", "AVAILABLE", None),
        ("A014", "TYPE-B", 2018, 1630.0, 1120, "GROUNDED", "AWAITING_SPARE", "Hydraulic pump pressure loss; awaiting HYD-PUMP-02 spare"),
        ("A015", "TYPE-C", 2022, 380.0, 290, "AVAILABLE", "AVAILABLE", None),
        ("A016", "TYPE-A", 2017, 1870.0, 1310, "GROUNDED", "MANDATORY_INSPECTION", "Mandatory landing gear structural NDT inspection overdue"),
        ("A017", "TYPE-A", 2018, 1490.0, 1020, "AT_RISK", "RISK_BASED_GROUNDING", "Predictive health alert: propulsion degradation lower bound 47h < 72h horizon; requires BK-04"),
        ("A018", "TYPE-B", 2020, 810.0, 590, "GROUNDED", "ACTIVE_FAULT", "Avionics MIL-STD-1553 bus intermittent sync drop; requires card replacement"),
        ("A019", "TYPE-C", 2021, 690.0, 520, "MAINTENANCE", "SCHEDULED_MAINTENANCE", "100-Hour electrical starter generator scheduled servicing"),
        ("A020", "TYPE-B", 2021, 620.0, 440, "AVAILABLE", "AVAILABLE", None),
    ]

    aircraft_objs = []
    component_objs = []
    task_objs = []
    log_objs = []

    subsystems = ["PROPULSION", "HYDRAULIC", "AVIONICS", "LANDING_GEAR", "ELECTRICAL"]

    for ac_id, ac_type, yr, hrs, cyc, curr_st, avail_st, g_reason in fleet_configs:
        ac = AircraftModel(
            aircraft_id=ac_id,
            aircraft_type=ac_type,
            commissioned_year=yr,
            flight_hours=hrs,
            flight_cycles=cyc,
            recent_utilization_hrs_per_day=2.4,
            current_location="BASE_NORTH_AMB",
            current_status=curr_st,
            availability_status=avail_st,
            grounding_reason=g_reason,
            scenario_id="SIH-DEMO-01",
            last_updated=timestamp_now
        )
        aircraft_objs.append(ac)

        # Build 5 subsystem components per aircraft
        for sub in subsystems:
            comp_id = f"{ac_id}-{sub}"
            health_pct = 95.0
            h_state = "HEALTHY"
            pred_rul = 280.0

            if ac_id == "A017" and sub == "PROPULSION":
                health_pct = 48.0
                h_state = "DEGRADING"
                pred_rul = 54.0
            elif ac_id == "A012" and sub == "PROPULSION":
                health_pct = 62.0
                h_state = "SCHEDULED_DUE"
                pred_rul = 78.0
            elif ac_id == "A014" and sub == "HYDRAULIC":
                health_pct = 32.0
                h_state = "DEFECTIVE"
                pred_rul = 0.0
            elif ac_id == "A016" and sub == "LANDING_GEAR":
                health_pct = 60.0
                h_state = "INSPECTION_OVERDUE"
                pred_rul = 85.0
            elif ac_id == "A018" and sub == "AVIONICS":
                health_pct = 40.0
                h_state = "DEFECTIVE"
                pred_rul = 0.0
            elif ac_id == "A019" and sub == "ELECTRICAL":
                health_pct = 68.0
                h_state = "SERVICING_DUE"
                pred_rul = 90.0

            c = ComponentModel(
                component_id=comp_id,
                aircraft_id=ac_id,
                component_type=sub,
                component_name=f"{ac_type} {sub.capitalize()} Module",
                operating_hours=hrs,
                operating_cycles=cyc,
                installation_date="2024-01-15",
                rated_life_hours=400.0,
                criticality="CRITICAL" if sub in ["PROPULSION", "HYDRAULIC", "LANDING_GEAR"] else "ESSENTIAL",
                current_health_state=h_state,
                health_index_pct=health_pct,
                predicted_rul_hours=pred_rul
            )
            component_objs.append(c)

            # Generate synthetic technical log entries
            log_objs.append(TechnicalLogModel(
                log_id=f"LOG-{comp_id}-01",
                aircraft_id=ac_id,
                component_type=sub,
                timestamp=timestamp_now,
                record_type="PREFLIGHT_INSPECTION" if h_state == "HEALTHY" else "DEFECT_ENTRY",
                description=f"Standard telemetry check for {sub}. Status: {h_state}." if h_state == "HEALTHY" else f"Maintenance required for {sub}: {g_reason or 'Subsystem wear exceeds limits'}",
                reported_by_alias="Eng-Tech Base Flightline",
                severity="LOW" if h_state == "HEALTHY" else ("CRITICAL" if ac_id in ["A017", "A014"] else "HIGH"),
                maintenance_reference=f"AMM-CH-{sub[:3]}-2026",
                source_type="SYNTHETIC OPERATIONAL SCENARIO DATA"
            ))

    session.add_all(aircraft_objs)
    session.add_all(component_objs)
    session.add_all(log_objs)

    # 7. Concrete Maintenance Tasks (Demonstrator Resource Conflict Problem)
    tasks = [
        # A017: Impending propulsion failure predicted by ML -> Requires BK-04, PROPULSION_L2, BAY-01/02
        MaintenanceTaskModel(
            task_id="TASK-A017-PROP",
            aircraft_id="A017",
            component_type="PROPULSION",
            task_name="Turbofan Compressor Bearing Module Overhaul (ML Predicted)",
            priority="CRITICAL",
            estimated_duration_hours=6.0,
            earliest_start_hour=0.0,
            deadline_hour=54.0,  # Based on predicted expected RUL
            mandatory=True,
            required_skill="PROPULSION_L2",
            required_bay_type="HEAVY_PROPULSION",
            required_tool="TOOL-DIAG-01",
            required_spare="BK-04",
            quantity_required=1,
            trigger_type="RUL_PREDICTION",
            prediction_id="PRED-A017-PROP-01",
            status="PENDING"
        ),
        # A012: Scheduled heavy propulsion overhaul -> Also requires BK-04, BAY-01/02, PROPULSION_L2
        MaintenanceTaskModel(
            task_id="TASK-A012-PROP",
            aircraft_id="A012",
            component_type="PROPULSION",
            task_name="Scheduled 500-Hour Turbofan Phase Overhaul",
            priority="HIGH",
            estimated_duration_hours=8.0,
            earliest_start_hour=0.0,
            deadline_hour=48.0,
            mandatory=True,
            required_skill="PROPULSION_L2",
            required_bay_type="HEAVY_PROPULSION",
            required_tool="TOOL-DIAG-01",
            required_spare="BK-04",
            quantity_required=1,
            trigger_type="SCHEDULED",
            prediction_id=None,
            status="PENDING"
        ),
        # A008: Scheduled propulsion inspection -> Competes for PROPULSION_L2 specialist (TECH-01)
        MaintenanceTaskModel(
            task_id="TASK-A008-PROP",
            aircraft_id="A008",
            component_type="PROPULSION",
            task_name="Propulsion Borescope Diagnostic Phase Check",
            priority="MEDIUM",
            estimated_duration_hours=4.0,
            earliest_start_hour=0.0,
            deadline_hour=36.0,
            mandatory=False,
            required_skill="PROPULSION_L2",
            required_bay_type="MULTI_ROLE",
            required_tool="TOOL-DIAG-01",
            required_spare=None,
            quantity_required=0,
            trigger_type="SCHEDULED",
            prediction_id=None,
            status="PENDING"
        ),
        # A014: Hydraulic pump replacement -> Requires HYD-PUMP-02, HYDRAULICS_L2, BAY-02
        MaintenanceTaskModel(
            task_id="TASK-A014-HYD",
            aircraft_id="A014",
            component_type="HYDRAULIC",
            task_name="Main Engine-Driven Hydraulic Pump Replacement",
            priority="CRITICAL",
            estimated_duration_hours=5.0,
            earliest_start_hour=0.0,
            deadline_hour=24.0,
            mandatory=True,
            required_skill="HYDRAULICS_L2",
            required_bay_type="MULTI_ROLE",
            required_tool="TOOL-HYDR-01",
            required_spare="HYD-PUMP-02",
            quantity_required=1,
            trigger_type="FAULT",
            prediction_id=None,
            status="PENDING"
        ),
        # A016: Landing gear NDT inspection -> Requires LANDING_GEAR skill, BAY-02/03
        MaintenanceTaskModel(
            task_id="TASK-A016-GEAR",
            aircraft_id="A016",
            component_type="LANDING_GEAR",
            task_name="Mandatory Landing Gear Ultrasonic NDT Structural Inspection",
            priority="CRITICAL",
            estimated_duration_hours=4.0,
            earliest_start_hour=0.0,
            deadline_hour=16.0,
            mandatory=True,
            required_skill="LANDING_GEAR",
            required_bay_type="RAPID_INSPECTION",
            required_tool="TOOL-INSP-01",
            required_spare=None,
            quantity_required=0,
            trigger_type="MANDATORY",
            prediction_id=None,
            status="PENDING"
        ),
        # A018: Avionics bus card replacement -> Requires AVIONICS_L2, AV-BUS-01
        MaintenanceTaskModel(
            task_id="TASK-A018-AVIO",
            aircraft_id="A018",
            component_type="AVIONICS",
            task_name="MIL-STD-1553 Mission Bus Controller Card Replacement",
            priority="HIGH",
            estimated_duration_hours=3.5,
            earliest_start_hour=0.0,
            deadline_hour=30.0,
            mandatory=True,
            required_skill="AVIONICS_L2",
            required_bay_type="RAPID_INSPECTION",
            required_tool="TOOL-AVIO-01",
            required_spare="AV-BUS-01",
            quantity_required=1,
            trigger_type="FAULT",
            prediction_id=None,
            status="PENDING"
        ),
        # A019: Electrical starter generator service -> Requires ELECTRICAL skill, ELEC-GEN-03
        MaintenanceTaskModel(
            task_id="TASK-A019-ELEC",
            aircraft_id="A019",
            component_type="ELECTRICAL",
            task_name="Integrated Starter Generator 100-Hour Scheduled Servicing",
            priority="MEDIUM",
            estimated_duration_hours=4.5,
            earliest_start_hour=0.0,
            deadline_hour=40.0,
            mandatory=False,
            required_skill="ELECTRICAL",
            required_bay_type="MULTI_ROLE",
            required_tool="TOOL-ELEC-01",
            required_spare="ELEC-GEN-03",
            quantity_required=1,
            trigger_type="SCHEDULED",
            prediction_id=None,
            status="PENDING"
        ),
        # A003: Routine opportunity inspection during ground turn
        MaintenanceTaskModel(
            task_id="TASK-A003-INSP",
            aircraft_id="A003",
            component_type="AVIONICS",
            task_name="Avionics Software Bit-Check & Firmware Integrity Test",
            priority="LOW",
            estimated_duration_hours=2.0,
            earliest_start_hour=24.0,
            deadline_hour=60.0,
            mandatory=False,
            required_skill="AVIONICS_L2",
            required_bay_type="RAPID_INSPECTION",
            required_tool="TOOL-AVIO-01",
            required_spare=None,
            quantity_required=0,
            trigger_type="INSPECTION",
            prediction_id=None,
            status="PENDING"
        )
    ]
    session.add_all(tasks)

    session.commit()
    print("Database successfully seeded with 20 aircraft, components, tasks, spares, technicians, and bays.")

if __name__ == "__main__":
    populate_seed_data()
