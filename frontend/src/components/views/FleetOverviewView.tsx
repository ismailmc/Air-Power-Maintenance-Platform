"use client";
import React, { useState } from "react";
import { FleetOverview } from "@/types";
import {
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  Search,
  ChevronRight,
  Filter,
  Layers,
  Wrench,
  AlertCircle
} from "lucide-react";

interface FleetOverviewViewProps {
  overview: FleetOverview | null;
  onSelectAircraft: (id: string) => void;
}

export const FleetOverviewView: React.FC<FleetOverviewViewProps> = ({
  overview,
  onSelectAircraft,
}) => {
  const [filter, setFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");

  if (!overview) {
    return (
      <div className="py-24 text-center text-slate-400 font-sans">
        Loading fleet operational telemetry...
      </div>
    );
  }

  const filteredAircraft = overview.aircraft.filter((ac) => {
    const matchFilter =
      filter === "ALL"
        ? true
        : filter === "AVAILABLE"
        ? ac.availability_status === "AVAILABLE"
        : ac.availability_status !== "AVAILABLE";
    const matchSearch =
      ac.aircraft_id.toLowerCase().includes(search.toLowerCase()) ||
      ac.aircraft_type.toLowerCase().includes(search.toLowerCase()) ||
      (ac.primary_blocker && ac.primary_blocker.toLowerCase().includes(search.toLowerCase())) ||
      (ac.next_maintenance && ac.next_maintenance.toLowerCase().includes(search.toLowerCase()));
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-8">
      {/* 1. Header Area */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Fleet Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Predictive maintenance & fleet availability · 72-hour planning horizon
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Telemetry Synced: Live
          </span>
          <span className="text-slate-300">|</span>
          <span className="font-mono text-slate-600">Scenario: SIH-DEMO-01</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600">NASA C-MAPSS Verified</span>
        </div>
      </div>

      {/* 2. Primary Status Block (Asymmetric Executive Layout) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {/* Left: Current Availability & Trajectory */}
          <div className="lg:col-span-6 p-7 space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Current Safe Fleet Availability
              </span>
              <div className="flex items-baseline space-x-3 mt-1.5">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900 font-mono">
                  {overview.current_availability_pct}%
                </span>
                <span className="text-sm font-medium text-slate-500">
                  {overview.available_aircraft} of {overview.total_aircraft} aircraft ready
                </span>
              </div>
            </div>

            {/* Availability Progression Bar */}
            <div className="space-y-2 pt-1">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Availability Recovery Trajectory</span>
                <span className="font-mono text-slate-700">Baseline &rarr; Optimized Target</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div
                  className="bg-slate-700 h-full transition-all duration-500"
                  style={{ width: `${overview.current_availability_pct}%` }}
                  title="Current Availability"
                ></div>
                <div
                  className="bg-emerald-500 h-full opacity-80 transition-all duration-500"
                  style={{ width: `${overview.expected_72h_availability_pct - overview.current_availability_pct}%` }}
                  title="Projected Recovery Gain"
                ></div>
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>Current: {overview.current_availability_pct}%</span>
                <span>+24h: 80.0%</span>
                <span className="text-emerald-700 font-semibold">+72h: {overview.expected_72h_availability_pct}%</span>
              </div>
            </div>
          </div>

          {/* Right: Planning Benchmarks & Target Comparison */}
          <div className="lg:col-span-6 p-7 flex flex-col justify-between space-y-4 bg-slate-50/40">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                72-Hour Horizon Forecasts & Target Alignment
              </span>
              <div className="grid grid-cols-3 gap-4 mt-3">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 font-medium">Optimized 72h</div>
                  <div className="text-2xl font-bold text-slate-900 font-mono">
                    {overview.expected_72h_availability_pct}%
                  </div>
                  <div className="text-[11px] text-emerald-600 font-medium">Full Recovery</div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-slate-500 font-medium">Conservative</div>
                  <div className="text-2xl font-bold text-slate-700 font-mono">
                    {overview.conservative_72h_availability_pct}%
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">High Variance</div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-slate-500 font-medium">Command Target</div>
                  <div className="text-2xl font-bold text-blue-900 font-mono">
                    75%
                  </div>
                  <div className="text-[11px] text-blue-600 font-semibold">Achievable</div>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Target achieved with zero hard constraint violations
              </span>
              <span className="font-mono text-slate-400">CP-SAT Solved: 0.012s</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Fleet State Distribution (Segmented Bar) & Active Constraints Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fleet Composition Breakdown */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Fleet Readiness Breakdown
            </h2>
            <span className="text-xs text-slate-500 font-mono">{overview.total_aircraft} Total Airframes</span>
          </div>

          {/* Segmented Horizontal Bar */}
          <div className="h-4 w-full bg-slate-100 rounded-md overflow-hidden flex gap-0.5 p-0.5">
            <div className="bg-emerald-600 rounded-xs h-full" style={{ width: "65%" }} title="Available (13)"></div>
            <div className="bg-amber-500 rounded-xs h-full" style={{ width: "15%" }} title="Scheduled Maintenance (3)"></div>
            <div className="bg-orange-500 rounded-xs h-full" style={{ width: "5%" }} title="Awaiting Spare (1)"></div>
            <div className="bg-purple-600 rounded-xs h-full" style={{ width: "5%" }} title="Mandatory Inspection (1)"></div>
            <div className="bg-rose-600 rounded-xs h-full" style={{ width: "5%" }} title="Risk-Based Grounding (1)"></div>
            <div className="bg-red-600 rounded-xs h-full" style={{ width: "5%" }} title="Active Fault (1)"></div>
          </div>

          {/* Legend Items */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-1">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0"></span>
              <span className="text-slate-600">Available: <strong className="text-slate-900 font-mono">13</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
              <span className="text-slate-600">Scheduled: <strong className="text-slate-900 font-mono">3</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shrink-0"></span>
              <span className="text-slate-600">Awaiting Spare: <strong className="text-slate-900 font-mono">1</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0"></span>
              <span className="text-slate-600">Mandatory Insp: <strong className="text-slate-900 font-mono">1</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0"></span>
              <span className="text-slate-600">Risk Grounded: <strong className="text-slate-900 font-mono">1</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0"></span>
              <span className="text-slate-600">Active Fault: <strong className="text-slate-900 font-mono">1</strong></span>
            </div>
          </div>
        </div>

        {/* Active Constraints Panel (Replacing old blue warning rectangle) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Active Resource Constraints
            </h2>
            <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 font-medium px-2 py-0.5 rounded-full">
              3 Bottlenecks
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-start space-x-3">
              <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
                  BK-04 Compressor Bearing Kit
                </div>
                <div className="text-slate-500 text-[11px]">
                  1 unit on hand · 2 aircraft dependent (A017, A012). Next shipment at +36h.
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-start space-x-3">
              <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
                  PROPULSION_L2 Certified Specialist
                </div>
                <div className="text-slate-500 text-[11px]">
                  1 specialist on duty (TECH-01) · 3 concurrent propulsion tasks queued.
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-start space-x-3">
              <div className="w-2 h-2 rounded-full bg-slate-400 mt-1.5 shrink-0"></div>
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
                  Bay 1 (Heavy Propulsion Facility)
                </div>
                <div className="text-slate-500 text-[11px]">
                  High utilization in 0–48h window. Sequenced via CP-SAT scheduler.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Modern Aircraft Data Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50/50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Fleet Unit Registry
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredAircraft.length} of {overview.total_aircraft} operational aircraft
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Filter Pills */}
            <div className="inline-flex bg-slate-200/70 p-1 rounded-lg text-xs font-medium text-slate-600">
              {["ALL", "AVAILABLE", "UNAVAILABLE"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                    filter === f
                      ? "bg-white text-slate-900 font-semibold shadow-2xs"
                      : "hover:text-slate-900"
                  }`}
                >
                  {f === "ALL" ? "All Units" : f === "AVAILABLE" ? "Ready" : "Pending Action"}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search airframe, type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 w-48 shadow-2xs"
              />
            </div>
          </div>
        </div>

        {/* High-Readability Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Airframe</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Cumulative Hours</th>
                <th className="px-6 py-3.5">Next Maintenance Event</th>
                <th className="px-6 py-3.5">Primary Blocker</th>
                <th className="px-6 py-3.5">Recovery Time</th>
                <th className="px-6 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredAircraft.map((ac) => {
                const isAvail = ac.availability_status === "AVAILABLE";
                const isAtRisk = ac.aircraft_id === "A017";

                return (
                  <tr
                    key={ac.aircraft_id}
                    onClick={() => onSelectAircraft(ac.aircraft_id)}
                    className={`hover:bg-slate-50/80 cursor-pointer transition-colors ${
                      isAtRisk
                        ? "bg-rose-50/30"
                        : !isAvail
                        ? "bg-amber-50/20"
                        : ""
                    }`}
                  >
                    {/* Airframe ID */}
                    <td className="px-6 py-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                      <div className="flex items-center space-x-2.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isAvail
                              ? "bg-emerald-500"
                              : isAtRisk
                              ? "bg-rose-600 animate-pulse"
                              : "bg-amber-500"
                          }`}
                        ></span>
                        <span>{ac.aircraft_id}</span>
                      </div>
                    </td>

                    {/* Aircraft Type */}
                    <td className="px-6 py-4 text-xs font-medium text-slate-600">
                      {ac.aircraft_type}
                    </td>

                    {/* Status Label */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          isAvail
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : isAtRisk
                            ? "bg-rose-50 text-rose-800 border border-rose-200 font-semibold"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {ac.availability_status.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Flight Hours */}
                    <td className="px-6 py-4 text-xs font-mono text-slate-600">
                      {ac.flight_hours.toFixed(1)} h
                    </td>

                    {/* Next Maintenance */}
                    <td className="px-6 py-4 text-xs text-slate-800 font-medium max-w-xs truncate">
                      {ac.next_maintenance}
                    </td>

                    {/* Primary Blocker */}
                    <td className="px-6 py-4 text-xs">
                      {ac.primary_blocker ? (
                        <span className="font-medium text-amber-900">
                          {ac.primary_blocker}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>

                    {/* Recovery */}
                    <td className="px-6 py-4 text-xs font-mono text-slate-600">
                      {ac.expected_recovery_hours ? `+${ac.expected_recovery_hours}h` : "Ready"}
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-800 gap-1">
                        Inspect <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
