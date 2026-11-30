import { FleetOverview, AircraftTwin, PredictionWhy, OptimizationBenchmark, FeasibilityResult } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8005";

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    },
    cache: "no-store"
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export async function getFleetOverview(): Promise<FleetOverview> {
  return fetchJson<FleetOverview>("/api/fleet/overview");
}

export async function getAircraftTwin(aircraftId: string): Promise<AircraftTwin> {
  return fetchJson<AircraftTwin>(`/api/aircraft/${aircraftId}`);
}

export async function getFleetPredictions(): Promise<{ count: number; predictions: any[] }> {
  return fetchJson<{ count: number; predictions: any[] }>("/api/predictions/fleet-predictions");
}

export async function getPredictionWhy(aircraftId: string, component: string = "Propulsion"): Promise<PredictionWhy> {
  return fetchJson<PredictionWhy>(`/api/predictions/why?aircraft_id=${aircraftId}&component_name=${component}`);
}

export async function getMaintenanceTasks(): Promise<{ count: number; tasks: any[] }> {
  return fetchJson<{ count: number; tasks: any[] }>("/api/maintenance/tasks");
}

export async function getOpportunityWindows(): Promise<{ count: number; opportunities: any[] }> {
  return fetchJson<{ count: number; opportunities: any[] }>("/api/maintenance/opportunity-windows");
}

export async function getResources(): Promise<{ spares: any[]; technicians: any[]; bays: any[]; tools: any[] }> {
  const [sparesRes, techsRes, baysRes, toolsRes] = await Promise.all([
    fetchJson<any>("/api/resources/spares"),
    fetchJson<any>("/api/resources/technicians"),
    fetchJson<any>("/api/resources/bays"),
    fetchJson<any>("/api/resources/tools")
  ]);
  return {
    spares: sparesRes.spares || [],
    technicians: techsRes.technicians || [],
    bays: baysRes.bays || [],
    tools: toolsRes.tools || []
  };
}

export async function getOptimizationBenchmark(): Promise<OptimizationBenchmark> {
  return fetchJson<OptimizationBenchmark>("/api/optimization/benchmark");
}

export async function evaluateFeasibility(
  targetPct: number = 75.0,
  horizonHours: number = 72.0,
  profile: string = "EXPECTED"
): Promise<FeasibilityResult> {
  return fetchJson<FeasibilityResult>("/api/feasibility/evaluate", {
    method: "POST",
    body: JSON.stringify({
      target_availability_pct: targetPct,
      planning_horizon_hours: horizonHours,
      uncertainty_profile: profile
    })
  });
}

export async function getCurrentScenario(): Promise<any> {
  return fetchJson<any>("/api/scenarios/current");
}

export async function applySpareDelay(spareId: string = "BK-04", delayHours: number = 12.0): Promise<any> {
  return fetchJson<any>("/api/scenarios/disrupt/spare-delay", {
    method: "POST",
    body: JSON.stringify({ spare_id: spareId, delay_hours: delayHours })
  });
}

export async function resetScenario(): Promise<any> {
  return fetchJson<any>("/api/scenarios/reset", { method: "POST" });
}

export async function getDataFabricStatus(): Promise<any> {
  return fetchJson<any>("/api/data-sources/status");
}

export async function getProvenanceManifest(): Promise<any> {
  return fetchJson<any>("/api/data-sources/provenance-manifest");
}

export async function getMissionReadinessReport(): Promise<any> {
  return fetchJson<any>("/api/reports/readiness-audit");
}
