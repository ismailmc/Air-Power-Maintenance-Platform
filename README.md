# AIR POWER
## AI-Driven Predictive Maintenance & Fleet Availability Optimisation Platform

**Smart India Hackathon 2026 — Problem Statement ID: SIH26249**  
**Problem Creator Organization:** Ministry of Defence (MoD)  
**Department:** Ministry of Education's Innovation Cell (MIC)  
**Technology Bucket:** Transportation & Logistics | **Category:** Software  

---

## 1. Official Problem & Purpose

Low aircraft availability in defence aviation is primarily driven by fragmented, siloed, and reactive maintenance practices:
- Health-monitoring systems, technical debrief records, spare inventories, and base maintenance resources operate in isolated administrative systems.
- This fragmentation delays fault prediction, causes avoidable aircraft downtime, sub-optimally utilizes high-value maintenance assets, and depresses operational fleet availability.

**AIR POWER** directly addresses SIH26249 through **one single closed loop**:
```
FRAGMENTED MAINTENANCE DATA
        ↓
AIR POWER UNIFIED MAINTENANCE DATA FABRIC
        ↓
AI PREDICTIVE HEALTH ENGINE (NASA C-MAPSS Turbofan Run-to-Failure Data + Quantile Intervals)
        ↓
AIRCRAFT DIGITAL TWINS (Live Health State, RUL & Maintenance DAG Model)
        ↓
MAINTENANCE REQUIREMENT GENERATION
        ↓
RESOURCE CONSTRAINTS CHECK (Spares BK-04 + Tech Certifications + Bays + Tooling)
        ↓
AVAILABILITY-AWARE MAINTENANCE OPTIMIZER (Google OR-Tools CP-SAT: Min Unavailable Aircraft Hours)
        ↓
REDUCED AIRCRAFT DOWNTIME & ELIMINATED CONFLICTS
        ↓
IMPROVED SAFE FLEET AVAILABILITY (Target Feasibility & Readiness Recovery)
```

---

## 2. Four Primary Capabilities (Strict Architecture)

To avoid feature bloat, **AIR POWER** is strictly structured around four core pillars:

1. **Unified Maintenance Data Fabric**: Integrates official public government research datasets with complete provenance tracking (SHA-256 hashes, source URLs, licenses, schema versions) and offline-first cache resilience.
2. **Predictive Health Engine**: Asset-isolated machine learning (zero data leakage across engines), predicting Remaining Useful Life (RUL) with quantile uncertainty bounds, evidence-based trust scoring, and an auditable "WHY?" evidence drawer.
3. **Aircraft Digital Twins**: Real-time state machine for 20 demonstrator aircraft (`A001`–`A020`), tracking component health, readiness dependency DAGs, and strict availability math.
4. **Availability-Aware Maintenance Optimizer**: Google OR-Tools CP-SAT discrete optimizer minimizing Unavailable Aircraft Hours (UAH) subject to 12 non-negotiable hard constraints, compared against a Feasible Resource-Aware Earliest Due Date (EDD) baseline.

---

## 3. Data Integrity, Provenance & Scientific Honesty

### 3.1 Public Government & Research Data Foundation
- **NASA C-MAPSS Turbofan Degradation Simulation (FD001)**: Run-to-failure multivariate degradation data from the NASA Prognostics Center of Excellence (A. Saxena et al., 2008). 100 training engines, 100 unseen test engines with ground truth. SHA-256 verified and cached locally.
- **DGCA India Civil Aviation Statistics**: Official handbook statistics on fleet size and subsystem defect distributions in Indian operating environments.
- **IMD (India Meteorological Department)**: Regional airbase environmental parameters (temperature, humidity, atmospheric dust impact multipliers).

### 3.2 Synthetic Operational Scenario Disclaimer
> **MANDATORY DEFENCE DISCLAIMER:** All operational fleet parameters (aircraft identifiers `A001`–`A020`, aircraft classes `TYPE-A`/`TYPE-B`/`TYPE-C`, base technician rosters, maintenance bay capacities, and spare part codes such as `BK-04`) are **SYNTHETIC OPERATIONAL SCENARIO DATA** created purely for demonstration. No classified Indian military operational information is accessed, modeled, or claimed.

### 3.3 Degradation vs Scenario Task Semantics
The public machine learning pipeline predicts **high-pressure compressor / turbofan propulsion degradation** using NASA C-MAPSS FD001. The operational mapping of this degradation to a `BK-04` bearing replacement task is explicitly designated as **SYNTHETIC SCENARIO LOGIC**.

---

## 4. Predictive Health Engine & Unseen Asset Benchmark

The ML pipeline was trained on NASA C-MAPSS FD001 using strict asset-level isolation (actual unique engine IDs partitioned dynamically, ensuring zero overlap between training and validation). The models were evaluated on the **100 unseen test engines** using true measured outcomes:

| Model | Test Partition | MAE (Cycles) | RMSE (Cycles) | NASA Score (Asymmetric) | Inference Time / Unit | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Ridge Linear Baseline** | 100 Unseen Units | 17.78 | 22.11 | 1409.1 | 0.002 ms | Benchmark Baseline |
| **Random Forest Regressor** | 100 Unseen Units | 14.38 | 19.11 | 934.3 | 0.148 ms | Benchmark Baseline |
| **Gradient Boosting Regressor** | 100 Unseen Units | **13.73** | **18.66** | **909.9** | **0.007 ms** | **Primary Selected** |

- **Quantile Uncertainty Intervals**: 10th and 90th percentile regressors generate bounded intervals (e.g., A017 has an expected RUL of 54h with interval `[47h, 61h]`).
- **Empirical Interval Coverage**: Measured at **69.0%** on the 100 unseen test engines.
- **Evidence-Based Trust Panel**: Evaluates sensor coverage (98%), data freshness (0.5h), training similarity (91.5%), record completeness (94%), and flags any discrepancies between telemetry and aircrew debrief logs.

---

## 5. Maintenance Optimization & Constraint Enforcement

### 5.1 Optimization Formulation
$$\min \text{Unavailable Aircraft Hours (UAH)} = \sum_{a \in \mathcal{A}} \int_{0}^{72} \mathbf{1}_{\{\text{unavailable}(a, t)\}} \, dt + \lambda_1 \sum \text{OverduePenalty} + \lambda_2 \sum \text{RiskPenalty}$$

### 5.2 The 12 Non-Negotiable Hard Constraints
1. **Technician No-Overlap**: No technician assigned to overlapping work orders (`AddNoOverlap`).
2. **Skill Certification**: Task assigned only to technicians possessing verified qualifications (e.g., `PROPULSION_L2`).
3. **Bay Capacity**: Maintenance bays cannot exceed capacity (1 aircraft per bay).
4. **Tool Exclusivity**: Constrained specialized diagnostic rigs cannot exceed available quantity.
5. **Non-Negative Spare Stock**: Cumulative consumption cannot exceed on-hand inventory + replenishment arrivals.
6. **Spare Arrival Precedence**: Task start hour $\ge$ spare arrival hour.
7. **Mandatory Deadlines**: Airworthiness directives must be completed before deadline.
8. **Safety Non-Deferral**: Safety-critical items cannot be deferred when deferral is locked.
9. **Incompatible Task Mutex**: Aircraft cannot undergo incompatible concurrent maintenance.
10. **Precedence**: Sequential work orders respect minimum buffer intervals.
11. **Grounded State Enforcement**: Aircraft awaiting or undergoing maintenance cannot be counted as available.
12. **Independent Post-Solve Validator**: Raw solver output must pass an external rule validation engine before rendering.

### 5.3 Measured Benchmark (Baseline EDD vs Air Power CP-SAT)
Both the Feasible Resource-Aware EDD baseline and Air Power CP-SAT optimizer were evaluated on the canonical `SIH-DEMO-01` scenario (20 aircraft, 72-hour horizon):

| Metric | Resource-Aware EDD Baseline | Air Power CP-SAT Optimizer | Operational Impact |
| :--- | :---: | :---: | :--- |
| **72h Fleet Availability** | 100.0% | 100.0% | Full fleet restored |
| **Unavailable Aircraft Hours (UAH)** | 120.0 h | **115.5 h** | **4.5 Hours Downtime Saved** |
| **Overdue Mandatory Tasks** | 0 | **0** | Zero safety compromise |
| **Technician Conflicts** | 0 (Cleared) | **0 (Cleared)** | Zero double-booking |
| **Bay Conflicts** | 0 (Cleared) | **0 (Cleared)** | Capacity respected |
| **Spare Violations** | 0 (Cleared) | **0 (Cleared)** | Stock $\ge$ 0 strictly maintained |
| **Solve Runtime** | 0.005 s | **0.012 s** | Real-time decision support |
| **Independent Validator** | **PASSED** | **PASSED** | 100% verified |

---

## 6. Deterministic SIH Demo Narrative

The demonstration follows one unified narrative:
1. **Initial State**: 20 aircraft (`A001`–`A020`). 13 available, 7 grounded/in-maintenance. Fleet availability is **65.0%**.
2. **Predictive Health Alert**: High-pressure compressor wear detected on **A017** (expected RUL 54h, interval `[47h, 61h]`). Because the lower bound (47h) falls below the 72h horizon, maintenance is generated.
3. **The Resource Conflict**:
   - A017 requires spare `BK-04`, skill `PROPULSION_L2`, and Bay 1/2.
   - A012 scheduled overhaul also requires `BK-04`.
   - Inventory has only **1 unit** of `BK-04` on hand (replenishment at +36h).
   - A008 requires the same `PROPULSION_L2` specialist.
   - Base has only **1 propulsion specialist** on duty.
4. **Optimization**: Air Power CP-SAT stages A017 into Bay 1 first (saving risk downtime), synchronizes A012 with the +36h spare arrival, and schedules A008 without conflict, saving **4.5 hours of unavailable aircraft downtime**.
5. **Target Feasibility Request**: Commander requests **75% availability within 72h** &rarr; Solver outputs **ACHIEVABLE** (Projected: 100%).
6. **Live Supply Chain Disruption**: The user injects a 12-hour delay to `BK-04` replenishment. Scenario increments to **v15**. Re-optimization flags `BK-04` as the primary readiness blocker, shifts A012 completion, and outputs updated feasibility with minimum recovery options.

---

## 7. Installation & Quick Start

### 7.1 Prerequisites
- Python 3.12+
- Node.js v20+ / npm 10+

### 7.2 Backend Setup
```bash
cd /home/ismail/Documents/SIH_IDEA_5
# Activate virtual environment
source backend/.venv/bin/activate

# Run automated test suite (21 unit and integration tests)
pytest backend/tests/

# Launch FastAPI backend server (Runs on port 8005)
PYTHONPATH=. uvicorn backend.app.main:app --host 127.0.0.1 --port 8005
```
Backend API documentation is available at: `http://127.0.0.1:8005/docs`

### 7.3 Frontend Setup
```bash
cd /home/ismail/Documents/SIH_IDEA_5/frontend

# Launch Next.js production server (Runs on port 3000)
npm run start -- -p 3000

# Or run development server
npm run dev
```
Open your browser at: `http://localhost:3000`

---

## 8. Automated Test Coverage Summary

The test suite contains **21 comprehensive tests** covering every layer:
- `backend/tests/test_data_fabric.py`: Provenance manifest integrity, SHA-256 checksums, offline cache fallback, and actual C-MAPSS unit ID extraction.
- `backend/tests/test_ml_pipeline.py`: Asset-isolated train/validation split, empirical metrics, prediction intervals, and multi-factor trust evaluation.
- `backend/tests/test_constraints.py`: Injected violation assertions (technician double-booking, skill mismatches, bay overflows, tool limits, spare stockouts, mandatory overdue).
- `backend/tests/test_optimizer.py`: Baseline EDD vs CP-SAT side-by-side run, UAH minimization, and independent validator assertion.
- `backend/tests/test_scenario_flow.py`: Disruption injection, spare delay propagation, and scenario version incrementing (`v14` &rarr; `v15`).
- `backend/tests/test_api_endpoints.py`: REST routes, schema validation, and digital twin endpoints.
