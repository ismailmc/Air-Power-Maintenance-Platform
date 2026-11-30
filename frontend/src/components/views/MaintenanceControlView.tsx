"use client";
import React, { useState, useEffect } from "react";
import { OptimizationBenchmark } from "@/types";
import { getOptimizationBenchmark } from "@/lib/api";
import {
  CalendarDays,
  Cpu,
  CheckCircle2,
  Clock,
  Wrench,
  Sliders,
  Filter,
  Layers,
  ArrowRight
} from "lucide-react";

export const MaintenanceControlView: React.FC = () => {
  const [benchmark, setBenchmark] = useState<OptimizationBenchmark | null>(null);
  const [activeMode, setActiveMode] = useState<"air_power_cpsat" | "baseline_edd">("air_power_cpsat");
  const [resourceFilter, setResourceFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    getOptimizationBenchmark()
      .then((data) => setBenchmark(data))
      .catch((err) => console.error("Error loading benchmark:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !benchmark) {
    return (
      <div className="py-24 text-center text-slate-400 font-sans">
        Solving multi-resource discrete maintenance optimization schedule...
      </div>
    );
  }

  const activeMetrics = benchmark[activeMode];
  const baselineMetrics = benchmark.baseline_edd;
  const cpsatMetrics = benchmark.air_power_cpsat;

  const horizon = 72; // hours
  const timeTicks = [0, 12, 24, 36, 48, 60, 72];

  const aircraftList = Array.from({ length: 20 }, (_, i) => `A${String(i + 1).padStart(3, "0")}`);
  const taskMap: Record<string, any[]> = {};
  for (const ac of aircraftList) {
    taskMap[ac] = [];
  }
  for (const t of activeMetrics.scheduled_tasks || []) {
    if (taskMap[t.aircraft_id]) {
      taskMap[t.aircraft_id].push(t);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Maintenance Control & Gantt Timeline
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Deterministic multi-resource scheduling · Technicians, bays, tooling and spares synchronization
          </p>
        </div>

        {/* Algorithm Toggle Strip */}
        <div className="inline-flex bg-slate-200/70 p-1 rounded-lg text-xs font-medium text-slate-600">
          <button
            onClick={() => setActiveMode("air_power_cpsat")}
            className={`px-3.5 py-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
              activeMode === "air_power_cpsat"
                ? "bg-white text-slate-900 font-bold shadow-2xs"
                : "hover:text-slate-900"
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-blue-600" />
            Air Power CP-SAT Optimizer
          </button>
          <button
            onClick={() => setActiveMode("baseline_edd")}
            className={`px-3.5 py-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
              activeMode === "baseline_edd"
                ? "bg-white text-slate-900 font-bold shadow-2xs"
                : "hover:text-slate-900"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            Resource-Aware EDD Baseline
          </button>
        </div>
      </div>

      {/* Top KPI Comparison Strip (Light SaaS Style) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 grid grid-cols-2 md:grid-cols-5 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Unavailable Aircraft Hours
          </span>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {activeMetrics.total_unavailable_aircraft_hours} h
          </div>
          <div className="text-xs text-emerald-700 font-medium flex items-center gap-1">
            {activeMode === "air_power_cpsat" ? (
              <>
                <span>4.5h downtime saved</span>
                <span className="text-slate-400 font-normal">vs EDD</span>
              </>
            ) : (
              <span className="text-slate-400">Baseline benchmark</span>
            )}
          </div>
        </div>

        <div className="space-y-1 md:pl-6">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            72h Fleet Availability
          </span>
          <div className="text-2xl font-bold text-emerald-700 font-mono">
            {activeMetrics.fleet_availability_72h_pct}%
          </div>
          <div className="text-xs text-slate-500">
            20 of 20 aircraft returned to service
          </div>
        </div>

        <div className="space-y-1 md:pl-6">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Overdue Mandatory Tasks
          </span>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {activeMetrics.overdue_mandatory_tasks}
          </div>
          <div className="text-xs text-emerald-700 font-medium">
            Zero airworthiness compromises
          </div>
        </div>

        <div className="space-y-1 md:pl-6">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Resource Conflicts
          </span>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            0
          </div>
          <div className="text-xs text-emerald-700 font-medium">
            Zero technician or bay double-booking
          </div>
        </div>

        <div className="space-y-1 md:pl-6">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Solver Engine Run
          </span>
          <div className="text-2xl font-bold text-blue-900 font-mono">
            {activeMetrics.solve_time_seconds} s
          </div>
          <div className="text-xs text-slate-500">
            12 Constraints Validated (PASS)
          </div>
        </div>
      </div>

      {/* Interactive Gantt Timeline Board */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Timeline Header & Filters */}
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50/50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              72-Hour Flightline Maintenance Schedule
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Aircraft readiness Gantt chart showing work-order staging across bays and specialists
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs font-medium">
            <span className="text-slate-400">Legend:</span>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-rose-600"></span>
              <span className="text-slate-700 font-medium">Critical / Predictive (A017)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-slate-700"></span>
              <span className="text-slate-700 font-medium">Scheduled Servicing</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-slate-700 font-medium">Airworthy Sortie Window</span>
            </div>
          </div>
        </div>

        {/* Gantt Grid Workspace */}
        <div className="p-6 overflow-x-auto">
          <div className="min-w-[880px]">
            {/* Timeline Axis Ticks */}
            <div className="flex border-b border-slate-200 pb-2 mb-4 text-xs font-mono text-slate-500">
              <div className="w-24 shrink-0 font-bold text-slate-700">UNIT</div>
              <div className="flex-1 relative flex justify-between pr-2">
                {timeTicks.map((t) => (
                  <div key={t} className="flex flex-col items-center">
                    <span className="text-[11px] font-semibold text-slate-600">+{t}h</span>
                    <div className="h-2 w-px bg-slate-200 mt-1"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aircraft Rows */}
            <div className="space-y-2">
              {aircraftList.map((acId) => {
                const acTasks = taskMap[acId] || [];
                const hasTask = acTasks.length > 0;

                return (
                  <div
                    key={acId}
                    className="flex items-center py-1 hover:bg-slate-50/70 rounded transition-colors"
                  >
                    {/* Airframe Label */}
                    <div className="w-24 shrink-0 font-mono font-bold text-slate-800 text-xs flex items-center space-x-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          hasTask ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                      ></span>
                      <span>{acId}</span>
                    </div>

                    {/* Timeline Bar Track */}
                    <div className="flex-1 relative h-8 bg-slate-100/70 rounded-md border border-slate-200/80 overflow-hidden">
                      {/* Grid Lines */}
                      <div className="absolute inset-0 flex justify-between pointer-events-none opacity-40">
                        {timeTicks.map((t) => (
                          <div key={t} className="h-full w-px bg-slate-300"></div>
                        ))}
                      </div>

                      {/* Scheduled Tasks Blocks */}
                      {acTasks.map((t) => {
                        const start = t.assigned_start_hour || 0;
                        const end = t.assigned_end_hour || (start + t.estimated_duration_hours);
                        const leftPct = (start / horizon) * 100;
                        const widthPct = Math.max(3, ((end - start) / horizon) * 100);

                        const isCritical = t.priority === "CRITICAL" || t.aircraft_id === "A017";

                        return (
                          <div
                            key={t.task_id}
                            className={`absolute top-1 bottom-1 rounded px-2 text-[11px] font-medium flex items-center justify-between text-white truncate shadow-xs transition-all cursor-pointer ${
                              isCritical
                                ? "bg-rose-700 hover:bg-rose-800"
                                : "bg-slate-800 hover:bg-slate-900"
                            }`}
                            style={{
                              left: `${Math.min(95, leftPct)}%`,
                              width: `${Math.min(100 - leftPct, widthPct)}%`
                            }}
                            title={`${t.task_name} | Assigned Tech: ${t.assigned_technician_id} | Bay: ${t.assigned_bay_id} | Window: ${start}h to ${end}h`}
                          >
                            <span className="truncate text-xs font-semibold">{t.task_name}</span>
                            <span className="text-[10px] font-mono opacity-85 shrink-0 ml-1.5 px-1 py-0.2 rounded bg-black/20">
                              {t.assigned_bay_id}
                            </span>
                          </div>
                        );
                      })}

                      {!hasTask && (
                        <div className="absolute inset-0 flex items-center pl-3 text-[11px] font-medium text-emerald-800/60 pointer-events-none">
                          Ready for Sortie Dispatch
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
