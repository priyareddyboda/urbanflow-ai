import React, { useState } from 'react';
import { BottleneckItem } from '../types';
import { AlertTriangle, ShieldAlert, ArrowUpDown, Filter } from 'lucide-react';

interface BottlenecksViewProps {
  bottlenecks: BottleneckItem[];
  bottleneckCount: number;
}

export const BottlenecksView: React.FC<BottlenecksViewProps> = ({
  bottlenecks,
  bottleneckCount,
}) => {
  const [selectedIntersection, setSelectedIntersection] = useState<string>('ALL');

  const intersectionsList = Array.from(new Set(bottlenecks.map((b) => b.intersection_name)));

  const filteredBottlenecks = selectedIntersection === 'ALL'
    ? bottlenecks
    : bottlenecks.filter((b) => b.intersection_name === selectedIntersection);

  const activeFilteredCount = filteredBottlenecks.length;

  return (
    <div className="space-y-6">
      {/* Header with explicit Bottleneck Count */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Critical Bottleneck Identification
            </h2>
            {/* Requirement 5: Display exact number of bottlenecks beside column/header */}
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 shadow-sm">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>No. of Bottlenecks: {activeFilteredCount}</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Ranked approach legs evaluated by volume-to-capacity (V/C) ratios, queue growth rate, and incident impact.
          </p>
        </div>

        {/* Intersection Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedIntersection}
            onChange={(e) => setSelectedIntersection(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Intersections ({bottlenecks.length} Total Bottlenecks)</option>
            {intersectionsList.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Stat Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Bottlenecks Detected</span>
          <div className="text-2xl font-bold text-rose-400 flex items-baseline gap-2">
            <span>{bottleneckCount} Locations</span>
            <span className="text-xs text-slate-500 font-normal">in Hyderabad</span>
          </div>
          <p className="text-[11px] text-slate-400">Exceeding 0.78 Volume/Capacity threshold</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Severe Bottlenecks</span>
          <div className="text-2xl font-bold text-rose-300">
            {bottlenecks.filter((b) => b.congestion_level === 'Severe').length} Approaches
          </div>
          <p className="text-[11px] text-slate-400">V/C ratio ≥ 0.95 (Immediate signal re-split required)</p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Highest Queue Growth</span>
          <div className="text-2xl font-bold text-amber-300">
            +{Math.max(...bottlenecks.map((b) => b.queue_growth_rate))} veh/min
          </div>
          <p className="text-[11px] text-slate-400">Cyber Towers North Approach peak buildup</p>
        </div>
      </div>

      {/* Ranked Bottleneck Table */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            Ranked Bottlenecks Table ({activeFilteredCount} Listed)
          </h3>
          <span className="text-xs text-slate-400">Sorted by V/C Ratio & Queue Growth Rate</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold text-[11px] border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Bottleneck #</th>
                <th className="px-4 py-3">Intersection</th>
                <th className="px-4 py-3">Approach & Road</th>
                <th className="px-4 py-3">Peak Demand</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">V/C Ratio</th>
                <th className="px-4 py-3">Queue Growth</th>
                <th className="px-4 py-3">Congestion</th>
                <th className="px-4 py-3">Incident / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredBottlenecks.map((b) => (
                <tr key={`${b.intersection_id}-${b.approach}`} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3.5 font-bold text-slate-100 flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[11px] text-cyan-400">
                      {b.rank}
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal">/ {bottleneckCount}</span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-100">{b.intersection_name}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-200">
                    {b.road_name} <span className="text-indigo-400 font-semibold">({b.approach})</span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-white">{b.vehicles_per_min} veh/min</td>
                  <td className="px-4 py-3.5 text-slate-400">{b.capacity_per_min} veh/min</td>
                  <td className="px-4 py-3.5 font-extrabold text-rose-400 text-sm">{b.vc_ratio}</td>
                  <td className="px-4 py-3.5 font-mono text-amber-300">+{b.queue_growth_rate} veh/min</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        b.congestion_level === 'Severe'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : b.congestion_level === 'High'
                          ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {b.congestion_level}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        b.incident !== 'None'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {b.incident}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
