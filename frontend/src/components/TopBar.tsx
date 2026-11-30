"use client";
import React from "react";
import { Database, Clock, Activity, Cpu, CheckCircle } from "lucide-react";

interface TopBarProps {
  scenarioVersion: number;
  currentAvailability: number;
  availableCount: number;
  totalCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  scenarioVersion,
  currentAvailability,
  availableCount,
  totalCount,
}) => {
  return (
    <header className="h-14 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40">
      {/* Breadcrumb / Context */}
      <div className="flex items-center space-x-3 text-xs text-slate-500">
        <span className="font-semibold text-slate-700">Fleet Operations Center</span>
        <span>/</span>
        <span className="inline-flex items-center gap-1 text-slate-600 font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">
          <Database className="w-3 h-3 text-slate-400" />
          SCENARIO: SIH-DEMO-01
        </span>
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono font-medium bg-blue-50 text-blue-700 border border-blue-100">
          v{scenarioVersion}
        </span>
      </div>

      {/* Quick Metrics Strip */}
      <div className="flex items-center space-x-6 text-xs">
        <div className="flex items-center space-x-2 text-slate-600">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">Horizon:</span>
          <span className="font-semibold text-slate-800 font-mono">72 Hours</span>
        </div>

        <div className="h-4 w-px bg-slate-200"></div>

        <div className="flex items-center space-x-2 text-slate-600">
          <Cpu className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">Model:</span>
          <span className="font-semibold text-slate-800 font-mono">GBR v1.2</span>
        </div>

        <div className="h-4 w-px bg-slate-200"></div>

        <div className="flex items-center space-x-2.5">
          <span className="text-slate-400">Fleet Availability:</span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 font-mono font-bold text-slate-900 border border-slate-200/80">
            <span
              className={`w-2 h-2 rounded-full ${
                currentAvailability >= 70 ? "bg-emerald-500" : "bg-amber-500"
              }`}
            ></span>
            {currentAvailability}%
            <span className="font-normal text-slate-400 text-[11px]">
              ({availableCount}/{totalCount})
            </span>
          </span>
        </div>
      </div>
    </header>
  );
};
