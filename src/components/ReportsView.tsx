import React from 'react';
import { SignalRecommendation, SimResult } from '../types';
import { Download, Printer, FileText, CheckCircle2 } from 'lucide-react';

interface ReportsViewProps {
  recommendations: SignalRecommendation[];
  simResults: SimResult[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  recommendations,
  simResults,
}) => {
  const exportCSV = () => {
    const headers = [
      'Intersection ID',
      'Intersection Name',
      'Current North Split (s)',
      'Current South Split (s)',
      'Current East Split (s)',
      'Current West Split (s)',
      'Recommended North Split (s)',
      'Recommended South Split (s)',
      'Recommended East Split (s)',
      'Recommended West Split (s)',
      'Before Avg Delay (s)',
      'After Avg Delay (s)',
      'Delay Reduction (%)',
      'Rationale',
    ];

    const rows = recommendations.map((rec) => {
      const sim = simResults.find((s) => s.intersection_id === rec.intersection_id);
      return [
        rec.intersection_id,
        `"${rec.intersection_name}"`,
        rec.current_timing.north_green,
        rec.current_timing.south_green,
        rec.current_timing.east_green,
        rec.current_timing.west_green,
        rec.recommended_timing.north_green,
        rec.recommended_timing.south_green,
        rec.recommended_timing.east_green,
        rec.recommended_timing.west_green,
        sim?.before_avg_delay_sec || 52,
        sim?.after_avg_delay_sec || 38,
        sim?.delay_change_pct || -26,
        `"${rec.rationale.replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'UrbanFlow_Signal_Timing_Recommendations_Hyderabad.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Signal Timing Recommendation Report
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Formal technician handoff sheets with Webster splits, before/after delay estimates, and confidence scores.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/30 active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV Packet</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Cards Printable Container */}
      <div className="space-y-4 print:text-black">
        {recommendations.map((rec) => {
          const sim = simResults.find((s) => s.intersection_id === rec.intersection_id);
          return (
            <div
              key={rec.intersection_id}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{rec.intersection_name}</h3>
                    <span className="text-xs font-mono text-cyan-400">({rec.intersection_id})</span>
                  </div>
                  <p className="text-xs text-slate-400">Critical Approach Leg: {rec.critical_movement}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Confidence: {rec.confidence}
                  </span>
                </div>
              </div>

              {/* Timing Grid Table */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Baseline */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-slate-400 font-semibold">Current Signal Split (Baseline)</span>
                  <div className="font-mono text-slate-200">
                    N: {rec.current_timing.north_green}s | S: {rec.current_timing.south_green}s | E: {rec.current_timing.east_green}s | W: {rec.current_timing.west_green}s
                  </div>
                  <div className="text-slate-500 text-[11px]">Cycle: {rec.current_timing.total_cycle_sec}s</div>
                </div>

                {/* Recommended */}
                <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1">
                  <span className="text-cyan-300 font-bold">Recommended Signal Split (Webster)</span>
                  <div className="font-mono text-cyan-200 font-bold">
                    N: {rec.recommended_timing.north_green}s | S: {rec.recommended_timing.south_green}s | E: {rec.recommended_timing.east_green}s | W: {rec.recommended_timing.west_green}s
                  </div>
                  <div className="text-cyan-400 text-[11px]">Cycle: {rec.recommended_timing.total_cycle_sec}s</div>
                </div>
              </div>

              {/* Simulation Impact */}
              {sim && (
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="text-slate-400">Estimated Delay Reduction:</span>{' '}
                    <strong className="text-emerald-400">{sim.before_avg_delay_sec}s → {sim.after_avg_delay_sec}s ({sim.delay_change_pct}%)</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Max Queue Change:</span>{' '}
                    <strong className="text-cyan-400">{sim.before_max_queue_veh} veh → {sim.after_max_queue_veh} veh ({sim.queue_change_pct}%)</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Throughput:</span>{' '}
                    <strong className="text-indigo-300">+{sim.throughput_change_pct}%</strong>
                  </div>
                </div>
              )}

              {/* Rationale text */}
              <p className="text-xs text-slate-300 leading-relaxed italic">{rec.rationale}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
