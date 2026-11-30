"use client";
import React from "react";
import {
  LayoutDashboard,
  Layers,
  Activity,
  CalendarDays,
  Gauge,
  Database,
  CheckCircle2,
  SlidersHorizontal,
  FileText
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

interface NavigationProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

const TABS: { id: NavTab; label: string; icon: React.ElementType }[] = [
  { id: "fleet-overview", label: "Fleet Overview", icon: LayoutDashboard },
  { id: "digital-twins", label: "Aircraft Digital Twins", icon: Layers },
  { id: "predictive-health", label: "Predictive Health", icon: Activity },
  { id: "maintenance-control", label: "Maintenance Control", icon: CalendarDays },
  { id: "fleet-availability", label: "Fleet Availability", icon: Gauge },
  { id: "data-fabric", label: "Data Sources", icon: Database },
  { id: "model-validation", label: "Model Validation", icon: CheckCircle2 },
  { id: "what-if", label: "Scenario / What-If", icon: SlidersHorizontal },
  { id: "reports", label: "Reports", icon: FileText },
];

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="bg-[#091124] border-b border-[#1E2C52] px-6">
      <div className="max-w-7xl mx-auto flex space-x-1 overflow-x-auto py-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#1C2541] text-[#00F0FF] border border-[#00F0FF]/40 shadow-sm"
                  : "text-[#94A3B8] hover:text-white hover:bg-[#111C38]"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#00F0FF]' : 'text-[#64748B]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
