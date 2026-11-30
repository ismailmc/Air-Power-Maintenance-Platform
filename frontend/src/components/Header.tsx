"use client";
import React from "react";
import { Shield, Database, Clock, Activity, CheckCircle2 } from "lucide-react";

interface HeaderProps {
  scenarioVersion: number;
  currentAvailability: number;
}

export const Header: React.FC<HeaderProps> = ({ scenarioVersion, currentAvailability }) => {
  return (
    <header className="bg-[#0B132B] border-b border-[#1E2C52] px-6 py-3 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand & Problem Statement */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#1C2541] border border-[#00F0FF]/30 rounded-lg text-[#00F0FF] shadow-inner">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-wider text-white font-mono">AIR POWER</h1>
              <span className="text-[10px] bg-[#1C2541] border border-[#3A506B] text-[#38BDF8] px-2 py-0.5 rounded font-mono font-medium">
                SIH26249 • MoD
              </span>
              <span className="text-[10px] bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] px-2 py-0.5 rounded font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
                OFFLINE-FIRST
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] tracking-wide">
              AI-Driven Predictive Maintenance & Fleet Availability Optimisation Platform
            </p>
          </div>
        </div>

        {/* Telemetry & Scenario Status Bar */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-[#111C38] border border-[#1E2C52] px-3 py-1.5 rounded-md flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="text-[#64748B]">SCENARIO:</span>
            <span className="text-white font-semibold">SIH-DEMO-01</span>
            <span className="text-[#00F0FF] bg-[#1C2541] px-1.5 py-0.2 rounded text-[10px]">v{scenarioVersion}</span>
          </div>

          <div className="bg-[#111C38] border border-[#1E2C52] px-3 py-1.5 rounded-md flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span className="text-[#64748B]">HORIZON:</span>
            <span className="text-white font-semibold">72 Hours</span>
          </div>

          <div className="bg-[#111C38] border border-[#1E2C52] px-3 py-1.5 rounded-md flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[#10B981]" />
            <span className="text-[#64748B]">AVAILABILITY:</span>
            <span className={`font-bold ${currentAvailability >= 70 ? 'text-[#10B981]' : 'text-[#F59E0B]'}`}>
              {currentAvailability}%
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
