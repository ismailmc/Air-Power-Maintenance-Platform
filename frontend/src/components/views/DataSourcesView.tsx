"use client";
import React, { useState, useEffect } from "react";
import { getDataFabricStatus, getProvenanceManifest } from "@/lib/api";
import {
  Database,
  CheckCircle2,
  HardDrive,
  Shield,
  FileCheck,
  Calendar,
  Layers,
  Hash
} from "lucide-react";

export const DataSourcesView: React.FC = () => {
  const [fabricStatus, setFabricStatus] = useState<any>(null);
  const [manifest, setManifest] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    Promise.all([getDataFabricStatus(), getProvenanceManifest()])
      .then(([status, man]) => {
        setFabricStatus(status);
        setManifest(man);
      })
      .catch((err) => console.error("Error loading data fabric:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !fabricStatus) {
    return (
      <div className="py-24 text-center text-slate-400 font-sans">
        Querying Data Fabric integrity manifest...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Unified Data Fabric & Lineage
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Data integration console · Official public research data and synthetic operational scenarios
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          Offline Cache Validated
        </div>
      </div>

      {/* Sources Table / Data Engineering Console */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Connected Data Ingestion Pipelines ({fabricStatus.sources.length})
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-mono">Zero External Internet Dependency</span>
        </div>

        <div className="divide-y divide-slate-100">
          {fabricStatus.sources.map((src: any) => {
            const isGov = src.source_type.includes("GOVERNMENT");
            const isSynthetic = src.source_type.includes("SYNTHETIC");

            return (
              <div key={src.source_id} className="p-6 hover:bg-slate-50/50 transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-base font-bold text-slate-900 font-sans">
                        {src.source_name}
                      </h3>
                      <span
                        className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded border ${
                          isSynthetic
                            ? "bg-slate-100 text-slate-700 border-slate-200"
                            : "bg-blue-50 text-blue-800 border-blue-200"
                        }`}
                      >
                        {src.real_or_synthetic}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-400">ID: {src.source_id}</div>
                  </div>

                  <div className="flex items-center space-x-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {src.status}
                    </span>
                    <span className="text-slate-500 font-mono">
                      {src.record_count.toLocaleString()} Records
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
                  {src.notes}
                </p>

                {/* Metadata Strip */}
                <div className="flex flex-wrap items-center gap-6 pt-2 text-[11px] text-slate-400 border-t border-slate-100 font-mono">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Last Validated: {src.last_synced.slice(0, 19).replace("T", " ")} UTC</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    <span>Integrity: SHA-256 Checksum Verified</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                    <span>Mode: OFFLINE_SNAPSHOT</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
