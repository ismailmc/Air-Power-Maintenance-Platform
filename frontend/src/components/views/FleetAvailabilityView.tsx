"use client";
import React, { useState, useEffect } from "react";
import { FeasibilityResult } from "@/types";
import { evaluateFeasibility } from "@/lib/api";
import {
  Gauge,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sliders,
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers
} from "lucide-react";

export const FleetAvailabilityView: React.FC = () => {
  const [targetPct, setTargetPct] = useState<number>(75);
  const [horizonHours, setHorizonHours] = useState<number>(72);
  const [uncertaintyProfile, setUncertaintyProfile] = useState<string>("EXPECTED");
  const [feasibility, setFeasibility] = useState<FeasibilityResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleEvaluate = () => {
    setLoading(true);
    evaluateFeasibility(targetPct, horizonHours, uncertaintyProfile)
      .then((data) => setFeasibility(data))
      .catch((err) => console.error("Error evaluating feasibility:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    handleEvaluate();
  }, []);

  return (
    <div className="space-y-8">
      {/* 1. Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Fleet Availability & Recovery Solver
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Operational decision support workspace · Evaluates feasibility boundaries and minimum resource additions
        </p>
      </div>

      {/* 2. Availability Forecast Curves (Large Visualization) */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Availability Forecast Curves (72-Hour Horizon)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Propagated uncertainty trajectories across optimistic, expected, and conservative degradation rates
            </p>
          </div>

          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span className="text-slate-600 font-medium">Optimistic (100%)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span className="text-slate-600 font-medium">Expected (100%)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span>
              <span className="text-slate-600 font-medium">Conservative (94%)</span>
            </div>
          </div>
        </div>

        {/* Clean SVG Trend Visualization */}
        <div className="h-56 w-full pt-2">
          <svg className="w-full h-full" viewBox="0 0 800 200">
            {/* Grid Lines */}
            <line x1="50" y1="30" x2="770" y2="30" stroke="#F1F5F9" strokeWidth="1" />
            <text x="15" y="34" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">100%</text>

            <line x1="50" y1="80" x2="770" y2="80" stroke="#F1F5F9" strokeWidth="1" />
            <text x="20" y="84" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">85%</text>

            <line x1="50" y1="130" x2="770" y2="130" stroke="#F1F5F9" strokeWidth="1" />
            <text x="20" y="134" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">70%</text>

            <line x1="50" y1="180" x2="770" y2="180" stroke="#E2E8F0" strokeWidth="1" />
            <text x="20" y="184" fill="#94A3B8" fontSize="10" fontFamily="sans-serif">55%</text>

            {/* Target Line at 75% */}
            <line x1="50" y1="113" x2="770" y2="113" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 5" />
            <text x="715" y="108" fill="#64748B" fontSize="10" fontFamily="sans-serif" fontWeight="bold">
              Target 75%
            </text>

            {/* Trajectory Curves */}
            {/* Optimistic Curve */}
            <path
              d="M 60 148 C 220 120, 480 60, 750 30"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Expected Curve */}
            <path
              d="M 60 148 C 220 128, 480 75, 750 30"
              fill="none"
              stroke="#059669"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Conservative Curve */}
            <path
              d="M 60 148 C 220 135, 480 95, 750 50"
              fill="none"
              stroke="#D97706"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Markers */}
            <circle cx="60" cy="148" r="4" fill="#0F172A" />
            <text x="60" y="170" fill="#64748B" fontSize="10" fontFamily="sans-serif" textAnchor="middle">Current (65%)</text>

            <circle cx="280" cy="120" r="3.5" fill="#059669" />
            <text x="280" y="195" fill="#94A3B8" fontSize="10" fontFamily="sans-serif" textAnchor="middle">+24h</text>

            <circle cx="520" cy="75" r="3.5" fill="#059669" />
            <text x="520" y="195" fill="#94A3B8" fontSize="10" fontFamily="sans-serif" textAnchor="middle">+48h</text>

            <circle cx="750" cy="30" r="4" fill="#059669" />
            <text x="750" y="195" fill="#94A3B8" fontSize="10" fontFamily="sans-serif" textAnchor="middle">+72h (100%)</text>
          </svg>
        </div>
      </div>

      {/* 3. Target Recovery Solver Console */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Target Readiness Recovery Planner
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Test whether arbitrary availability goals are mathematically feasible within available base resources
          </p>
        </div>

        {/* Input Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 rounded-lg bg-slate-50 border border-slate-100">
          {/* Target Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-baseline text-xs">
              <span className="font-semibold text-slate-700">Target Availability:</span>
              <span className="font-mono text-base font-bold text-slate-900">{targetPct}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              step="5"
              value={targetPct}
              onChange={(e) => setTargetPct(Number(e.target.value))}
              className="w-full accent-slate-900 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>50%</span>
              <span>75% (Target)</span>
              <span>100%</span>
            </div>
          </div>

          {/* Horizon Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">Planning Horizon:</label>
            <div className="flex gap-2">
              {[24, 48, 72].map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizonHours(h)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                    horizonHours === h
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  +{h}h
                </button>
              ))}
            </div>
          </div>

          {/* Uncertainty Profile */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">Degradation Variance:</label>
            <div className="flex gap-2">
              {["OPTIMISTIC", "EXPECTED", "CONSERVATIVE"].map((p) => (
                <button
                  key={p}
                  onClick={() => setUncertaintyProfile(p)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                    uncertaintyProfile === p
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {p.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleEvaluate}
            disabled={loading}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg cursor-pointer transition-all shadow-xs flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            {loading ? "Solving Constraints..." : "Evaluate Feasibility Boundary"}
          </button>
        </div>

        {/* Solver Decision Card */}
        {feasibility && (
          <div
            className={`p-6 rounded-xl border space-y-4 transition-all ${
              feasibility.status === "ACHIEVABLE"
                ? "bg-emerald-50/50 border-emerald-200"
                : feasibility.status === "CONDITIONALLY ACHIEVABLE"
                ? "bg-amber-50/50 border-amber-200"
                : "bg-rose-50/50 border-rose-200"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200/60">
              <div className="flex items-center space-x-3">
                {feasibility.status === "ACHIEVABLE" ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                ) : feasibility.status === "CONDITIONALLY ACHIEVABLE" ? (
                  <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Mathematical Feasibility Decision
                  </span>
                  <span
                    className={`text-xl font-extrabold tracking-tight ${
                      feasibility.status === "ACHIEVABLE"
                        ? "text-emerald-800"
                        : feasibility.status === "CONDITIONALLY ACHIEVABLE"
                        ? "text-amber-800"
                        : "text-rose-800"
                    }`}
                  >
                    {feasibility.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-6 text-xs font-mono">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Requested:</span>
                  <span className="font-bold text-slate-800">{feasibility.target_availability_pct}%</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Max Achievable:</span>
                  <span className="font-bold text-emerald-700">{feasibility.max_achievable_availability_pct}%</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">With Uncertainty:</span>
                  <span className="font-bold text-slate-800">{feasibility.effective_projected_availability_pct}%</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {feasibility.message}
            </p>

            {/* Binding Constraints (If any) */}
            {feasibility.binding_constraints.length > 0 && (
              <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-2 text-xs">
                <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                  Identified Binding Constraints:
                </span>
                <ul className="text-slate-600 space-y-1 list-disc list-inside">
                  {feasibility.binding_constraints.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Minimum Change Recovery Options */}
            {feasibility.recovery_options && feasibility.recovery_options.length > 0 && (
              <div className="space-y-2 pt-1 text-xs">
                <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                  Minimal Resource Additions to Guarantee Target:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {feasibility.recovery_options.map((opt) => (
                    <div key={opt.option_id} className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{opt.title}</span>
                        <span className="text-emerald-700 font-mono">+{opt.projected_availability_pct}%</span>
                      </div>
                      <p className="text-slate-500 text-[11px]">{opt.resource_changes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
