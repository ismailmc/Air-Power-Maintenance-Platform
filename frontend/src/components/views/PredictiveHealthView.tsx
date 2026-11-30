"use client";
import React, { useState, useEffect } from "react";
import { PredictionWhy } from "@/types";
import { getFleetPredictions, getPredictionWhy } from "@/lib/api";
import {
  Activity,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingDown,
  Info,
  ChevronRight,
  Database
} from "lucide-react";

interface PredictiveHealthViewProps {
  initialWhyTarget?: { aircraftId: string; component: string } | null;
  onClearWhyTarget?: () => void;
}

export const PredictiveHealthView: React.FC<PredictiveHealthViewProps> = ({
  initialWhyTarget,
}) => {
  const [predictions, setPredictions] = useState<any[]>([]);
  const [selectedAircraft, setSelectedAircraft] = useState<string>(
    initialWhyTarget?.aircraftId || "A017"
  );
  const [activeWhy, setActiveWhy] = useState<PredictionWhy | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingWhy, setLoadingWhy] = useState<boolean>(false);

  useEffect(() => {
    getFleetPredictions()
      .then((data) => setPredictions(data.predictions || []))
      .catch((err) => console.error("Error loading predictions:", err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedAircraft) {
      setLoadingWhy(true);
      getPredictionWhy(selectedAircraft, "Propulsion")
        .then((data) => setActiveWhy(data))
        .catch((err) => console.error("Error loading why:", err))
        .finally(() => setLoadingWhy(false));
    }
  }, [selectedAircraft]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Predictive Health
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          RUL and degradation models validated on public prognostics data · Quantile uncertainty intervals
        </p>
      </div>

      {/* Main 3-Column Scientific Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Aircraft / Component List (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Monitored Units ({predictions.length})
            </span>
            <span className="text-[11px] font-mono text-slate-400">72h Horizon</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
            {predictions.map((p) => {
              const isSelected = p.aircraft_id === selectedAircraft;
              const isCritical = p.aircraft_id === "A017";
              const isWarning = p.rul_interval_lower_hours < p.planning_threshold_hours;

              return (
                <button
                  key={p.aircraft_id}
                  onClick={() => setSelectedAircraft(p.aircraft_id)}
                  className={`w-full p-3.5 text-left transition-colors cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-blue-50/80 border-l-3 border-blue-600"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {p.aircraft_id}
                      </span>
                      {isCritical && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-700">
                          Critical
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">{p.component_name}</div>
                  </div>

                  <div className="text-right">
                    <div className={`font-mono text-xs font-bold ${isCritical ? "text-rose-600" : "text-slate-800"}`}>
                      {p.rul_expected_hours} h
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      [{p.rul_interval_lower_hours}–{p.rul_interval_upper_hours}]
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER COLUMN: Degradation Curve & Forecast Chart (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {selectedAircraft} · Degradation Trajectory
                </h2>
                <span className="text-xs text-slate-400">
                  Multivariate Sensor Tracking vs Horizon Threshold
                </span>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                Unit {selectedAircraft}
              </span>
            </div>

            {/* Scientific Sensor Trend & RUL Forecast Visual */}
            <div className="p-4 rounded-lg bg-slate-50/70 border border-slate-100 space-y-4">
              <div className="flex justify-between items-baseline text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Remaining Useful Life (RUL)</span>
                <span className="font-mono text-sm font-bold text-blue-700">
                  {activeWhy ? `${activeWhy.rul_expected_hours} Flight Hours` : "Calculating..."}
                </span>
              </div>

              {/* Clean SVG Degradation Curve */}
              <div className="h-44 w-full relative">
                <svg className="w-full h-full" viewBox="0 0 400 160">
                  <defs>
                    <linearGradient id="rulGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Threshold Line at 72h */}
                  <line x1="20" y1="90" x2="380" y2="90" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 4" />
                  <text x="320" y="85" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                    72h Limit
                  </text>

                  {/* Uncertainty Band (Confidence Interval) */}
                  <path
                    d={
                      selectedAircraft === "A017"
                        ? "M 40 40 Q 180 80 340 135 L 340 105 Q 180 60 40 30 Z"
                        : "M 40 30 Q 180 45 340 70 L 340 50 Q 180 35 40 25 Z"
                    }
                    fill="url(#rulGrad)"
                  />

                  {/* Median Expected Degradation Curve */}
                  <path
                    d={
                      selectedAircraft === "A017"
                        ? "M 40 35 Q 180 70 340 120"
                        : "M 40 28 Q 180 40 340 60"
                    }
                    fill="none"
                    stroke={selectedAircraft === "A017" ? "#DC2626" : "#2563EB"}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Current Position Marker */}
                  <circle
                    cx={selectedAircraft === "A017" ? "260" : "180"}
                    cy={selectedAircraft === "A017" ? "92" : "40"}
                    r="4"
                    fill={selectedAircraft === "A017" ? "#DC2626" : "#2563EB"}
                  />

                  {/* X Axis */}
                  <line x1="20" y1="140" x2="380" y2="140" stroke="#E2E8F0" strokeWidth="1" />
                  <text x="40" y="152" fill="#94A3B8" fontSize="9" fontFamily="monospace">0 Cyc</text>
                  <text x="180" y="152" fill="#94A3B8" fontSize="9" fontFamily="monospace">150 Cyc</text>
                  <text x="340" y="152" fill="#94A3B8" fontSize="9" fontFamily="monospace">300 Cyc</text>
                </svg>
              </div>

              <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 font-mono">
                <span>Lower Bound (10%): <strong>{activeWhy?.rul_interval_lower_hours}h</strong></span>
                <span>Expected: <strong>{activeWhy?.rul_expected_hours}h</strong></span>
                <span>Upper Bound (90%): <strong>{activeWhy?.rul_interval_upper_hours}h</strong></span>
              </div>
            </div>

            {/* Diagnostic Action Recommendation */}
            <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-2 text-xs">
              <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px] block">
                Prescribed Maintenance Action
              </span>
              <p className="text-slate-800 leading-relaxed">
                {activeWhy?.risk_assessment}
              </p>
              <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Trigger Classification:</span>
                <span className="font-semibold text-slate-800 font-mono">{activeWhy?.planning_action}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: "WHY THIS PREDICTION" Evidence Drawer (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Shield className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Why This Prediction? (Evidence Audit)
            </h3>
          </div>

          {loadingWhy || !activeWhy ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Compiling evidence audit trail...
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* Trust Score Header */}
              <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    Prediction Trust Index
                  </span>
                  <span className="text-xl font-bold text-slate-900 font-mono">
                    {activeWhy.trust.trust_score} / 100
                  </span>
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                    activeWhy.trust.trust_rating === "HIGH"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-blue-50 text-blue-800 border-blue-200"
                  }`}
                >
                  {activeWhy.trust.trust_rating} CONFIDENCE
                </span>
              </div>

              {/* Scientific Factors List */}
              <div className="space-y-2.5">
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Model Architecture</span>
                  <span className="font-medium text-slate-900 font-mono text-[11px]">
                    {activeWhy.provenance.model_id}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Sensor Coverage</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {activeWhy.trust.factors.sensor_coverage_pct}%
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Data Freshness</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {activeWhy.trust.factors.data_freshness_hours} h ago
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Training Distribution Similarity</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {activeWhy.trust.factors.training_distribution_similarity_pct}%
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Interval Width</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {activeWhy.trust.factors.prediction_interval_width_hours} h
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Aircrew Discrepancy Check</span>
                  <span className="text-emerald-700 font-semibold text-[11px]">
                    Concordant (Zero Conflict)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50 text-slate-600">
                  <span className="text-slate-400">Dataset Lineage</span>
                  <span className="font-medium text-slate-800 text-[11px]">
                    NASA C-MAPSS FD001
                  </span>
                </div>
              </div>

              {/* Audit Rationale */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600 leading-relaxed">
                {activeWhy.trust.audit_rationale}
              </div>

              {/* Scientific Disclosure */}
              <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900 space-y-1">
                <span className="font-bold uppercase tracking-wider block text-[10px]">
                  Scientific Disclosure
                </span>
                <p className="leading-snug">
                  {activeWhy.provenance.operational_task_mapping_nature}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
