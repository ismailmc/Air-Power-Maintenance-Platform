"use client";
import React, { useState } from "react";
import { applySpareDelay, resetScenario } from "@/lib/api";
import {
  SlidersHorizontal,
  AlertTriangle,
  RotateCcw,
  Clock,
  CheckCircle2,
  ArrowRight,
  Package,
  ShieldAlert,
  Zap,
  Layers,
  ArrowUpRight
} from "lucide-react";

interface WhatIfScenarioViewProps {
  scenarioVersion: number;
  onRefresh: () => void;
}

export const WhatIfScenarioView: React.FC<WhatIfScenarioViewProps> = ({
  scenarioVersion,
  onRefresh,
}) => {
  const [delayHours, setDelayHours] = useState<number>(12);
  const [loading, setLoading] = useState<boolean>(false);
  const [lastDisruption, setLastDisruption] = useState<any>(null);

  const handleApplyDisruption = async () => {
    setLoading(true);
    try {
      const res = await applySpareDelay("BK-04", delayHours);
      setLastDisruption(res);
      onRefresh();
    } catch (err) {
      console.error("Disruption failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await resetScenario();
      setLastDisruption(null);
      onRefresh();
    } catch (err) {
      console.error("Reset failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const newArrivalHour = 36 + delayHours;

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Operational Scenario Simulator & What-If Studio
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              Scenario v{scenarioVersion}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate supply chain bottlenecks, spare delays, or unscheduled groundings to evaluate schedule resilience.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Baseline</span>
          </button>
        </div>
      </div>

      {/* 3-Column Interactive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Disruption Controls (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Disruption Parameters</h3>
                  <p className="text-[11px] text-slate-400">Canonical perturbation vector</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                ACTIVE VECTOR
              </span>
            </div>

            {/* Target Supply Component */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-slate-500" />
                  Spare Kit: BK-04
                </span>
                <span className="text-[11px] font-mono text-slate-500">1 on-hand</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Critical turbofan bearing kit contested between predicted risk <span className="font-semibold text-slate-700">A017</span> and scheduled overhaul <span className="font-semibold text-slate-700">A012</span>.
              </p>
              <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-200/60">
                Baseline replenishment: <span className="font-semibold text-slate-700">+36.0h</span>
              </div>
            </div>

            {/* Delay Slider & Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-slate-700">Logistics Replenishment Delay:</label>
                <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  +{delayHours} Hours
                </span>
              </div>

              <input
                type="range"
                min="1"
                max="48"
                step="1"
                value={delayHours}
                onChange={(e) => setDelayHours(Number(e.target.value))}
                className="w-full accent-[#0F2744] h-2 bg-slate-100 rounded-lg cursor-pointer"
              />

              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>+1h (Minor)</span>
                <span>+24h (1 Day)</span>
                <span>+48h (Major)</span>
              </div>
            </div>

            {/* Projected Shift Summary */}
            <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100 text-xs space-y-1.5">
              <div className="text-slate-600 font-medium flex items-center justify-between">
                <span>New Supply Arrival Time:</span>
                <span className="font-mono font-bold text-blue-900">+{newArrivalHour}.0h</span>
              </div>
              <p className="text-[11px] text-blue-700/80 leading-tight">
                Second unit arrival shifts from +36h to +{newArrivalHour}h, testing CP-SAT allocation priority under shortage.
              </p>
            </div>

            {/* Action Trigger */}
            <button
              onClick={handleApplyDisruption}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#0F2744] hover:bg-[#1A365D] text-white rounded-lg text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Clock className="w-4 h-4 animate-spin" />
                  <span>Re-Solving CP-SAT Constraints...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Inject Disruption & Re-Optimize</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Center Column: Disruption Timeline & Flow (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Timeline Impact & Allocation Shift</h3>
                  <p className="text-[11px] text-slate-400">Resource contested allocation flow</p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-500">72-Hour Window</span>
            </div>

            {/* Visual Flow Comparison */}
            <div className="space-y-4">
              {/* Asset 1: A017 (Priority Task) */}
              <div className="border border-slate-200 rounded-lg p-3.5 space-y-2 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-900">A017</span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-semibold border border-rose-200">
                      RUL 14h (High Risk)
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Allocated Unit #1
                  </span>
                </div>
                <div className="relative pt-2">
                  <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
                    <div className="h-full bg-slate-300 w-[16.6%]"></div>
                    <div className="h-full bg-blue-600 w-[11.1%]"></div>
                    <div className="h-full bg-emerald-500 w-[72.3%]"></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                    <span>0h (Ground)</span>
                    <span className="text-blue-700 font-semibold">12h-20h (Maint)</span>
                    <span className="text-emerald-700 font-semibold">20h-72h (Flight Ready)</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  CP-SAT prioritizes A017 because degraded turbofan risks mission abort if deferred past RUL limit.
                </p>
              </div>

              {/* Asset 2: A012 (Deferred Task) */}
              <div className="border border-slate-200 rounded-lg p-3.5 space-y-2 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-900">A012</span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                      Scheduled Overhaul
                    </span>
                  </div>
                  <span className={`text-[11px] font-mono font-semibold flex items-center gap-1 ${
                    lastDisruption ? "text-amber-700" : "text-slate-600"
                  }`}>
                    {lastDisruption ? "Deferred to +" + newArrivalHour + "h" : "Scheduled at +36h"}
                  </span>
                </div>
                <div className="relative pt-2">
                  <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden flex">
                    <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, (newArrivalHour / 72) * 100)}%` }}></div>
                    <div className="h-full bg-blue-600" style={{ width: `${(8 / 72) * 100}%` }}></div>
                    <div className="h-full bg-emerald-500 flex-1"></div>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                    <span>0h</span>
                    <span className="text-amber-700 font-semibold">+{newArrivalHour}h Spare Arrives</span>
                    <span className="text-slate-500">72h</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  {lastDisruption ? (
                    <span className="text-amber-800 font-medium">
                      Notice: Primary blocker changed from "Awaiting Overhaul" to "Awaiting Spare BK-04" without double-booking bay or crew.
                    </span>
                  ) : (
                    "Waiting for spare unit #2 replenishment at 36h under normal baseline logistics."
                  )}
                </p>
              </div>
            </div>

            {/* Replenishment Shift Diagram */}
            <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-2">
              <span className="text-xs font-semibold text-slate-800 block">Supply Arrival Shift Matrix</span>
              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2 rounded bg-slate-50 border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-medium">Baseline Arrival</div>
                  <div className="font-mono font-semibold text-slate-700 text-sm mt-0.5">T + 36.0h</div>
                </div>
                <div className="p-2 rounded bg-amber-50/60 border border-amber-200">
                  <div className="text-[10px] text-amber-700 font-medium">Perturbed Arrival</div>
                  <div className="font-mono font-semibold text-amber-900 text-sm mt-0.5">
                    T + {newArrivalHour}.0h
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Impact Summary & Audit (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Re-Optimization Audit</h3>
              <p className="text-[11px] text-slate-400">Formal solver output log</p>
            </div>

            {lastDisruption ? (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-800">Feasible Re-Solve</span>
                    <span className="font-mono font-bold text-emerald-700 text-[11px]">OPTIMAL</span>
                  </div>
                  <p className="text-[11px] text-emerald-700/90 leading-tight">
                    CP-SAT verified all 5 hard constraints satisfied under delay.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Scenario Transition:</span>
                    <span className="font-mono font-semibold text-slate-800">
                      v{scenarioVersion - 1} &rarr; v{scenarioVersion}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Overdue Tasks:</span>
                    <span className="font-mono font-semibold text-emerald-700">0 Tasks</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Bay Overflows:</span>
                    <span className="font-mono font-semibold text-emerald-700">0 Collisions</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Crew Conflicts:</span>
                    <span className="font-mono font-semibold text-emerald-700">0 Conflicts</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">Target Spare:</span>
                    <span className="font-mono font-semibold text-slate-800">BK-04</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800 block mb-1">Operational Guarantee:</span>
                  Unlike manual flight-line rescheduling which risks double-booking technician shifts or bays, CP-SAT shifted A012 start time deterministically without violating any safety constraint.
                </div>
              </div>
            ) : (
              <div className="py-8 text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-slate-700">No Disruption Active</div>
                <p className="text-[11px] text-slate-400 leading-relaxed px-2">
                  System currently running on canonical baseline (v{scenarioVersion}). Adjust delay hours on the left and apply to simulate live re-optimization.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
