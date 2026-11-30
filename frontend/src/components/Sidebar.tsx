"use client";
import React from "react";
import {
  Plane,
  Layers,
  Activity,
  CalendarDays,
  Gauge,
  Database,
  CheckCircle2,
  SlidersHorizontal,
  FileText,
  Shield
} from "lucide-react";

export type NavTab = 
  | "fleet-overview"
  | "digital-twins"
  | "predictive-health"
  | "maintenance-control"
  | "fleet-availability"
  | "data-fabric"
  | "model-validation"
  | "what-if"
  | "reports";

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ElementType }[] = [
  { id: "fleet-overview", label: "Fleet Overview", icon: Plane },
  { id: "digital-twins", label: "Aircraft Digital Twins", icon: Layers },
  { id: "predictive-health", label: "Predictive Health", icon: Activity },
  { id: "maintenance-control", label: "Maintenance Control", icon: CalendarDays },
  { id: "fleet-availability", label: "Fleet Availability", icon: Gauge },
  { id: "data-fabric", label: "Data Sources", icon: Database },
  { id: "model-validation", label: "Model Validation", icon: CheckCircle2 },
  { id: "what-if", label: "Scenario / What-If", icon: SlidersHorizontal },
  { id: "reports", label: "Readiness Reports", icon: FileText },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-[#0F2744] text-white flex items-center justify-center shadow-xs">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-base font-bold tracking-tight text-[#0F2744]">AIR POWER</span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                v1.2
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Aviation Engineering Ops</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1">
          <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left cursor-pointer ${
                  isActive
                    ? "bg-slate-100 text-[#0F2744] font-semibold shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#0F2744]" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info Box */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">Platform Mode</span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Offline Validated
          </span>
        </div>
        <div className="text-[11px] text-slate-400 leading-tight">
          SIH26249 • Ministry of Defence<br />
          National Innovation Cell (MIC)
        </div>
      </div>
    </aside>
  );
};
