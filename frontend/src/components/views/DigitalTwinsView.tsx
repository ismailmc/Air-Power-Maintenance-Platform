"use client";
import React, { useState, useEffect } from "react";
import { AircraftTwin, ComponentHealth } from "@/types";
import { getAircraftTwin } from "@/lib/api";
import {
  Plane,
  Activity,
  Wrench,
  Shield,
  Clock,
  AlertTriangle,
  FileText,
  ChevronDown,
  ArrowRight,
  TrendingDown,
  Sparkles
} from "lucide-react";

interface DigitalTwinsViewProps {
  initialAircraftId?: string;
  onOpenWhy: (aircraftId: string, component: string) => void;
}

export const DigitalTwinsView: React.FC<DigitalTwinsViewProps> = ({
  initialAircraftId = "A017",
  onOpenWhy,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialAircraftId);
  const [twin, setTwin] = useState<AircraftTwin | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const aircraftList = Array.from({ length: 20 }, (_, i) => `A${String(i + 1).padStart(3, "0")}`);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    getAircraftTwin(selectedId)
      .then((data) => {
        if (isMounted) setTwin(data);
      })
      .catch((err) => console.error("Error fetching twin:", err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [selectedId]);

  return (
    <div className="space-y-6">
      {/* Top Header with Aircraft Quick-Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Aircraft Digital Twin
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time physical asset health state, degradation telemetry, and readiness dependencies
          </p>
        </div>

        {/* Airframe Quick Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-500 uppercase">Selected Unit:</span>
          <div className="relative">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="bg-white border border-slate-300 font-mono font-bold text-slate-900 rounded-lg px-3 py-1.5 text-sm pr-8 focus:outline-none focus:border-slate-500 shadow-2xs cursor-pointer"
            >
              {aircraftList.map((id) => (
                <option key={id} value={id}>
                  {id} {id === "A017" ? "(Impending Degradation)" : ""}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>
      </div>

      {loading || !twin ? (
        <div className="py-24 text-center text-slate-400 font-sans">
          Hydrating digital twin telemetry state model...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Aircraft Identity & Specifications (3 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-mono font-bold">
                    <Plane className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 font-mono">
                      {twin.aircraft_id}
                    </h2>
                    <span className="text-xs text-slate-500">{twin.aircraft_type} Multirole</span>
                  </div>
                </div>

                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                    twin.availability_status === "AVAILABLE"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : twin.aircraft_id === "A017"
                      ? "bg-rose-50 text-rose-800 border-rose-200 animate-pulse"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {twin.availability_status.replace(/_/g, " ")}
                </span>
              </div>

              {/* Operational Stats List */}
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400">Commissioned</span>
                  <span className="font-semibold text-slate-700">{twin.commissioned_year}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400">Total Flight Hours</span>
                  <span className="font-mono font-bold text-slate-900">{twin.flight_hours.toFixed(1)} h</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400">Cumulative Flight Cycles</span>
                  <span className="font-mono font-semibold text-slate-700">{twin.flight_cycles}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400">Station / Base</span>
                  <span className="font-medium text-slate-700">Base North (Ambala Sector)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-400">Expected Recovery</span>
                  <span className="font-mono font-bold text-blue-700">
                    {twin.expected_recovery_hours ? `+${twin.expected_recovery_hours}h` : "Immediate (Ready)"}
                  </span>
                </div>
              </div>

              {/* Blocker Callout if Unavailable */}
              {twin.grounding_reason && (
                <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200/80 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Readiness Blocker Condition
                  </div>
                  <p className="text-xs text-amber-800 leading-snug">
                    {twin.grounding_reason}
                  </p>
                </div>
              )}
            </div>

            {/* Provenance Card */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
                Data Provenance Tag
              </span>
              <p className="text-[11px] leading-relaxed">
                Operating under <span className="font-mono text-slate-700">{twin.provenance.scenario_id}</span>.
                Telemetry and technical debrief entries mapped with verifiable audit checksums.
              </p>
            </div>
          </div>

          {/* CENTER & RIGHT COLUMN: Subsystem Health & Maintenance State (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Subsystem Health Progress & Degradation Matrix */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Subsystem Health & Degradation Status
                  </h3>
                </div>
                <span className="text-xs text-slate-400">5 Monitored Assemblies</span>
              </div>

              {/* Subsystems List with Progress Bars & RUL */}
              <div className="space-y-4">
                {twin.components.map((c) => {
                  const isDegrading = c.current_health_state !== "HEALTHY";
                  const isProp = c.component_type === "PROPULSION";

                  return (
                    <div
                      key={c.component_id}
                      className={`p-4 rounded-lg border transition-all ${
                        isDegrading
                          ? "bg-rose-50/20 border-rose-200"
                          : "bg-slate-50/40 border-slate-100"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                        <div className="flex items-center space-x-2.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              c.health_index_pct > 70
                                ? "bg-emerald-500"
                                : c.health_index_pct > 40
                                ? "bg-amber-500"
                                : "bg-rose-500"
                            }`}
                          ></span>
                          <span className="font-bold text-slate-900 text-sm">{c.component_name}</span>
                          <span className="text-slate-400 font-mono text-[11px]">({c.component_type})</span>
                        </div>

                        <div className="flex items-center space-x-4">
                          <span className="text-slate-500">
                            RUL:{" "}
                            <strong className={`font-mono ${isDegrading ? "text-rose-700" : "text-slate-900"}`}>
                              {c.predicted_rul_hours ? `${c.predicted_rul_hours} h` : "Nominal"}
                            </strong>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              c.current_health_state === "HEALTHY"
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-rose-50 text-rose-800 border-rose-200"
                            }`}
                          >
                            {c.current_health_state}
                          </span>
                        </div>
                      </div>

                      {/* Health Bar */}
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>Health Index: {c.health_index_pct}%</span>
                          <span>Rated: {c.operating_hours.toFixed(0)} / 500 h</span>
                        </div>
                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              c.health_index_pct > 70
                                ? "bg-emerald-500"
                                : c.health_index_pct > 40
                                ? "bg-amber-500"
                                : "bg-rose-500"
                            }`}
                            style={{ width: `${c.health_index_pct}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Propulsion "WHY?" Button */}
                      {isProp && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-xs">
                          <span className="text-slate-500 text-[11px]">
                            Prognostics algorithm: NASA C-MAPSS FD001 Gradient Boosting Model
                          </span>
                          <button
                            onClick={() => onOpenWhy(twin.aircraft_id, "Propulsion")}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 cursor-pointer transition-colors"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            Open "WHY?" Evidence Drawer
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Work Orders & Flight Debrief Logs (Side-by-side inside right container) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Active Tasks */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-100 pb-2.5">
                  <Wrench className="w-4 h-4 text-amber-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Associated Work Orders ({twin.active_tasks.length})
                  </h4>
                </div>

                {twin.active_tasks.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    No open maintenance work orders. Airframe cleared.
                  </p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {twin.active_tasks.map((t) => (
                      <div key={t.task_id} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5">
                        <div className="flex items-start justify-between">
                          <span className="font-semibold text-slate-900 leading-snug">{t.task_name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold shrink-0 ml-2">
                            {t.priority}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-500 pt-1">
                          <div>Skill: <strong className="text-slate-700">{t.required_skill}</strong></div>
                          <div>Bay: <strong className="text-slate-700">{t.required_bay_type}</strong></div>
                          <div>Spare: <strong className="text-slate-700">{t.required_spare || "None"}</strong></div>
                          <div>Duration: <strong className="text-slate-700">{t.duration_hours} h</strong></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Technical Debrief Entries */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                <div className="flex items-center space-x-2 border-b border-slate-100 pb-2.5">
                  <FileText className="w-4 h-4 text-slate-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Technical Log Debriefs ({twin.technical_logs.length})
                  </h4>
                </div>

                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 text-xs">
                  {twin.technical_logs.map((l) => (
                    <div key={l.log_id} className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-800">{l.record_type}</span>
                        <span className="text-slate-400 font-mono text-[10px]">{l.timestamp.slice(0, 10)}</span>
                      </div>
                      <p className="text-slate-600 text-xs leading-relaxed">{l.description}</p>
                      <div className="text-[10px] text-slate-400 pt-0.5">Reported by: {l.reported_by}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
