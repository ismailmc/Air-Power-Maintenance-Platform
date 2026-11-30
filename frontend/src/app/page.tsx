"use client";
import React, { useState, useEffect } from "react";
import { Sidebar, NavTab } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { FleetOverviewView } from "@/components/views/FleetOverviewView";
import { DigitalTwinsView } from "@/components/views/DigitalTwinsView";
import { PredictiveHealthView } from "@/components/views/PredictiveHealthView";
import { MaintenanceControlView } from "@/components/views/MaintenanceControlView";
import { FleetAvailabilityView } from "@/components/views/FleetAvailabilityView";
import { DataSourcesView } from "@/components/views/DataSourcesView";
import { ModelValidationView } from "@/components/views/ModelValidationView";
import { WhatIfScenarioView } from "@/components/views/WhatIfScenarioView";
import { ReportsView } from "@/components/views/ReportsView";
import { getFleetOverview, getCurrentScenario } from "@/lib/api";
import { FleetOverview } from "@/types";

export default function Home() {
  const [activeTab, setActiveTab] = useState<NavTab>("fleet-overview");
  const [overview, setOverview] = useState<FleetOverview | null>(null);
  const [scenarioVersion, setScenarioVersion] = useState<number>(14);
  const [selectedAircraftId, setSelectedAircraftId] = useState<string>("A017");
  const [whyTarget, setWhyTarget] = useState<{ aircraftId: string; component: string } | null>(null);

  const loadData = () => {
    getFleetOverview()
      .then((data) => setOverview(data))
      .catch((err) => console.error("Error loading overview:", err));

    getCurrentScenario()
      .then((sc) => {
        if (sc && sc.version) setScenarioVersion(sc.version);
      })
      .catch((err) => console.error("Error loading scenario:", err));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectAircraft = (id: string) => {
    setSelectedAircraftId(id);
    setActiveTab("digital-twins");
  };

  const handleOpenWhy = (aircraftId: string, component: string) => {
    setWhyTarget({ aircraftId, component });
    setActiveTab("predictive-health");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex">
      {/* Slim Vertical Left Navigation Rail */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Top Command Bar */}
        <TopBar
          scenarioVersion={scenarioVersion}
          currentAvailability={overview ? overview.current_availability_pct : 65}
          availableCount={overview ? overview.available_aircraft : 13}
          totalCount={overview ? overview.total_aircraft : 20}
        />

        {/* Large Flexible Workspace */}
        <main className="flex-1 p-8 max-w-[1600px] w-full mx-auto">
          {activeTab === "fleet-overview" && (
            <FleetOverviewView overview={overview} onSelectAircraft={handleSelectAircraft} />
          )}

          {activeTab === "digital-twins" && (
            <DigitalTwinsView initialAircraftId={selectedAircraftId} onOpenWhy={handleOpenWhy} />
          )}

          {activeTab === "predictive-health" && (
            <PredictiveHealthView
              initialWhyTarget={whyTarget}
              onClearWhyTarget={() => setWhyTarget(null)}
            />
          )}

          {activeTab === "maintenance-control" && <MaintenanceControlView />}

          {activeTab === "fleet-availability" && <FleetAvailabilityView />}

          {activeTab === "data-fabric" && <DataSourcesView />}

          {activeTab === "model-validation" && <ModelValidationView />}

          {activeTab === "what-if" && (
            <WhatIfScenarioView
              scenarioVersion={scenarioVersion}
              onRefresh={() => {
                loadData();
              }}
            />
          )}

          {activeTab === "reports" && <ReportsView />}
        </main>

        {/* Subtle Engineering Footer */}
        <footer className="border-t border-slate-200 py-3.5 px-8 text-xs text-slate-400 font-mono flex flex-col sm:flex-row items-center justify-between gap-2 no-print bg-white">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-700">AIR POWER</span>
            <span>•</span>
            <span>SIH26249</span>
            <span>•</span>
            <span>Ministry of Defence (MoD) / MIC</span>
          </div>
          <div className="text-slate-500">
            Offline Demonstrator Engine • Rigorous Resource-Aware Feasible Optimization
          </div>
        </footer>
      </div>
    </div>
  );
}
