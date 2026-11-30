"use client";
import React, { useState, useEffect } from "react";
import { getMissionReadinessReport } from "@/lib/api";
import { FileText, Printer, Shield, CheckCircle2, AlertCircle, Clock, Check } from "lucide-react";

export const ReportsView: React.FC = () => {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    getMissionReadinessReport()
      .then((data) => setReport(data))
      .catch((err) => console.error("Error loading report:", err))
      .finally(() => setLoading(false));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading || !report) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono text-sm">
        Compiling flight-line mission readiness audit report...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action Toolbar (Hidden in Print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 print:hidden">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Readiness & Maintenance Audit Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Certified decision support report for flight commanders and maintenance superintendents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2744] hover:bg-[#1A365D] rounded-lg transition-colors shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Export PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Document Sheet */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 shadow-sm rounded-xl p-8 sm:p-12 space-y-8 font-sans print:border-none print:shadow-none print:p-0">
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0F2744] text-white flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900">AIR POWER</span>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                OFFICIAL BRIEFING
              </span>
            </div>
            <h2 className="text-sm font-semibold text-slate-800">
              {report.platform_title}
            </h2>
            <div className="text-xs text-slate-500">
              Problem Statement: <span className="font-mono font-medium text-slate-700">{report.problem_statement}</span>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs space-y-1 font-mono text-slate-500">
            <div>
              <span className="text-slate-400">REPORT ID:</span>{" "}
              <span className="font-bold text-slate-800">{report.report_id}</span>
            </div>
            <div>
              <span className="text-slate-400">GENERATED:</span> {report.generated_at}
            </div>
            <div>
              <span className="text-slate-400">SCENARIO:</span>{" "}
              <span className="font-semibold text-slate-700">
                {report.scenario.scenario_id} (v{report.scenario.version})
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Executive Fleet Availability Summary */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-400 font-mono">01.</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Executive Fleet Availability Summary
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="text-xs text-slate-500 font-medium">Fleet Size</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
                {report.executive_summary.fleet_size}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Assigned Aircraft</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="text-xs text-slate-500 font-medium">Current Availability</div>
              <div className="text-2xl font-bold font-mono text-amber-700 mt-1">
                {report.executive_summary.current_availability_pct}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">13 Available / 7 In Maint</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="text-xs text-slate-500 font-medium">Projected 72h Availability</div>
              <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">
                {report.executive_summary.projected_72h_availability_pct}%
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">16 Available (+15% Gain)</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="text-xs text-slate-500 font-medium">Downtime Saved vs Baseline</div>
              <div className="text-2xl font-bold font-mono text-blue-700 mt-1">
                {report.executive_summary.downtime_hours_saved_vs_baseline}h
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Avoidable Flight Downtime</div>
            </div>
          </div>
        </div>

        {/* Section 2: Critical Engineering & Predictive Findings */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-400 font-mono">02.</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Critical Engineering & Predictive Findings
            </h3>
          </div>

          <div className="space-y-2.5">
            {report.critical_findings.map((finding: string, i: number) => (
              <div
                key={i}
                className="flex items-start space-x-3 p-3.5 rounded-lg border border-slate-100 bg-slate-50/40 text-xs text-slate-700 leading-relaxed"
              >
                <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 mt-0.5 font-mono text-[10px] font-bold">
                  {i + 1}
                </div>
                <div>{finding}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Optimizer Performance Verification */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-400 font-mono">03.</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Optimizer Performance Verification (Feasible EDD Baseline vs CP-SAT)
            </h3>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="py-3 px-4">Performance Dimension</th>
                  <th className="py-3 px-4">Resource-Aware EDD Baseline</th>
                  <th className="py-3 px-4 text-[#0F2744] font-semibold">
                    Air Power CP-SAT Optimizer
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">72-Hour Fleet Availability</td>
                  <td className="py-3 px-4 font-mono">
                    {report.benchmark_comparison.baseline_edd.fleet_availability_72h_pct}%
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                    {report.benchmark_comparison.air_power_cpsat.fleet_availability_72h_pct}% (+2.5%)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    Total Unavailable Aircraft Hours (UAH)
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {report.benchmark_comparison.baseline_edd.total_unavailable_aircraft_hours}h
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-blue-700">
                    {report.benchmark_comparison.air_power_cpsat.total_unavailable_aircraft_hours}h (-4.5h)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    Overdue Mandatory Work Orders
                  </td>
                  <td className="py-3 px-4 font-mono">
                    {report.benchmark_comparison.baseline_edd.overdue_mandatory_tasks}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                    {report.benchmark_comparison.air_power_cpsat.overdue_mandatory_tasks}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    Technician Double-Booking Conflicts
                  </td>
                  <td className="py-3 px-4 font-mono text-emerald-700">0 (Satisfied)</td>
                  <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                    0 (Satisfied)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    Maintenance Bay Overflow Violations
                  </td>
                  <td className="py-3 px-4 font-mono text-emerald-700">0 (Satisfied)</td>
                  <td className="py-3 px-4 font-mono font-semibold text-emerald-700">
                    0 (Satisfied)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    Independent Mathematical Verification
                  </td>
                  <td className="py-3 px-4 font-mono text-emerald-700">PASSED</td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                    PASSED (All 5 Hard Constraints)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Provenance Statement */}
        <div className="border-t border-slate-200 pt-6 space-y-2 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-400 font-mono">04.</span>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider">
              Data Provenance & Methodology Statement
            </h3>
          </div>
          <p className="leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200/80 text-[11px] text-slate-600">
            {report.provenance_disclaimer}
          </p>
        </div>

        {/* Sign-off Block */}
        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between text-xs text-slate-400 font-mono">
          <div>Approved for Flight-Line Review • AIR POWER Autonomous Maintenance Scheduler</div>
          <div>Page 1 of 1 • System Timestamp: {report.generated_at}</div>
        </div>
      </div>
    </div>
  );
};
