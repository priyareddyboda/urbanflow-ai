import React from 'react';
import { PeakPeriodInfo, TrafficRecord } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { Clock, TrendingUp, Zap, HelpCircle } from 'lucide-react';

interface TrafficAnalysisProps {
  records: TrafficRecord[];
  peaks: PeakPeriodInfo[];
}

export const TrafficAnalysis: React.FC<TrafficAnalysisProps> = ({
  records,
  peaks,
}) => {
  // Aggregate volume by 30-min time slot across all approaches
  const timeMap: Record<string, { time: string; avgVpm: number; totalVpm: number; count: number }> = {};
  records.forEach((r) => {
    if (!timeMap[r.timestamp]) {
      timeMap[r.timestamp] = { time: r.timestamp, avgVpm: 0, totalVpm: 0, count: 0 };
    }
    timeMap[r.timestamp].totalVpm += r.vehicles_per_minute;
    timeMap[r.timestamp].count += 1;
  });

  const timeSeries = Object.values(timeMap)
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((item) => ({
      time: item.time,
      avgVpm: Math.round(item.totalVpm / (item.count || 1)),
      totalVpm: item.totalVpm,
    }));

  // Group demand by Congestion Level
  const levelCounts = { Low: 0, Moderate: 0, High: 0, Severe: 0 };
  records.forEach((r) => {
    const capacity = Math.max(1, (r.lanes || 2) * 28);
    const vc = r.vehicles_per_minute / capacity;
    if (vc < 0.6) levelCounts.Low += 1;
    else if (vc < 0.82) levelCounts.Moderate += 1;
    else if (vc < 0.95) levelCounts.High += 1;
    else levelCounts.Severe += 1;
  });

  const levelData = [
    { name: 'Low (<0.60 V/C)', count: levelCounts.Low, color: '#10b981' },
    { name: 'Moderate (0.60-0.81 V/C)', count: levelCounts.Moderate, color: '#f59e0b' },
    { name: 'High (0.82-0.94 V/C)', count: levelCounts.High, color: '#f97316' },
    { name: 'Severe (≥0.95 V/C)', count: levelCounts.Severe, color: '#f43f5e' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Time-of-Day Traffic & Peak Analysis</h2>
        <p className="text-xs text-slate-400 mt-1">
          Historical flow aggregation identifying morning commute peaks, evening exit surges, and capacity utilization.
        </p>
      </div>

      {/* Peak Period Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {peaks.map((peak) => (
          <div
            key={peak.periodName}
            className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">{peak.periodName}</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                {peak.timeRange}
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-2xl font-bold text-slate-100">
                {peak.avgVehiclesPerMin} <span className="text-xs text-slate-400 font-normal">veh/min (avg)</span>
              </div>
              <div className="text-xs text-slate-400">
                Max Peak Demand: <strong className="text-cyan-400">{peak.maxVehiclesPerMin} veh/min</strong>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-800">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Peak Intensity:</span>
                <span className="font-bold text-indigo-400">{peak.peakIntensityPct}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${peak.peakIntensityPct}%` }}
                ></div>
              </div>
              <div className="text-[11px] text-slate-400 truncate pt-1">
                Busiest: <span className="text-slate-200">{peak.busiestApproach}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Rolling Flow Rate Chart */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Diurnal Traffic Flow Profile (Vehicles/Min vs Time)
            </h3>
            <p className="text-xs text-slate-400">
              Identifying recurring peak windows across Hyderabad arterial corridors
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
              />
              <Line type="monotone" dataKey="avgVpm" stroke="#38bdf8" strokeWidth={3} dot={{ r: 3, fill: '#38bdf8' }} name="Avg Veh/Min" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Congestion Score Model & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Formula Explanation */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400">
            <HelpCircle className="w-4 h-4" />
            <h3 className="text-sm font-bold text-slate-100">Congestion Score & Capacity Formula</h3>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            The congestion level is derived transparently by comparing historical traffic demand <code className="text-cyan-400 font-mono">V</code> against estimated saturation flow capacity <code className="text-cyan-400 font-mono">C</code>:
          </p>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 space-y-1">
            <div>V/C Ratio = Vehicles_Per_Min / (Lanes × 28 veh/min/lane)</div>
            <div className="text-[11px] text-slate-500 font-sans">Where 28 veh/min/lane represents saturation flow rate under signalized conditions.</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              <strong>Low (&lt;0.60):</strong> Unimpeded flow
            </div>
            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300">
              <strong>Moderate (0.60–0.81):</strong> Stable flow
            </div>
            <div className="p-2 rounded bg-orange-500/10 border border-orange-500/20 text-orange-300">
              <strong>High (0.82–0.94):</strong> Approaching saturation
            </div>
            <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300">
              <strong>Severe (≥0.95):</strong> Oversaturated queue buildup
            </div>
          </div>
        </div>

        {/* Level Distribution Chart */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Observation Windows by Congestion Level</h3>
            <p className="text-xs text-slate-400">Total observation instances across all 6 Hyderabad intersections</p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={levelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Bar dataKey="count" name="Instances" radius={[4, 4, 0, 0]}>
                  {levelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
