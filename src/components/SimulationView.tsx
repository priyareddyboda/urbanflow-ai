import React, { useState, useEffect } from 'react';
import { SimResult, SignalRecommendation } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Play, TrendingDown, Clock, Layers, Zap, AlertTriangle, ShieldCheck, Activity } from 'lucide-react';

interface SimulationViewProps {
  simResults: SimResult[];
  recommendations: SignalRecommendation[];
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  simResults,
  recommendations,
}) => {
  const [selectedIntId, setSelectedIntId] = useState<string>(
    simResults[0]?.intersection_id || 'HYD-INT-01'
  );

  useEffect(() => {
    if (simResults.length > 0 && !simResults.some((s) => s.intersection_id === selectedIntId)) {
      setSelectedIntId(simResults[0].intersection_id);
    }
  }, [simResults, selectedIntId]);

  const activeSim = simResults.find((s) => s.intersection_id === selectedIntId) || simResults[0];

  if (!activeSim) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Before vs After Queue & Delay Microsimulation
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Lightweight queue-based microsimulation model evaluating delay reduction, queue clearance, and throughput gains.
        </p>
      </div>

      {/* Mandatory Disclaimer Box */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
        <p className="leading-relaxed">
          <strong>Mandatory Notice:</strong> Results are estimates from a simplified queue simulation and do not guarantee real-world traffic improvement. Historical arrivals and saturation flow parameters are used for desktop evaluation only.
        </p>
      </div>

      {/* Intersection Selection Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {simResults.map((s) => {
          const isSelected = s.intersection_id === selectedIntId;
          return (
            <button
              key={s.intersection_id}
              onClick={() => setSelectedIntId(s.intersection_id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {s.intersection_name}
            </button>
          );
        })}
      </div>

      {/* Key Metric Comparison Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Average Delay */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Average Vehicle Delay</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-400">{activeSim.after_avg_delay_sec} sec</span>
            <span className="text-xs line-through text-slate-500">{activeSim.before_avg_delay_sec} sec</span>
          </div>
          <p className="text-xs font-bold text-emerald-400">
            {activeSim.delay_change_pct}% Estimated Delay Improvement
          </p>
        </div>

        {/* Metric 2: Max Queue Length */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Maximum Queue Length</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-cyan-300">{activeSim.after_max_queue_veh} veh</span>
            <span className="text-xs line-through text-slate-500">{activeSim.before_max_queue_veh} veh</span>
          </div>
          <p className="text-xs font-bold text-cyan-400">
            {activeSim.queue_change_pct}% Max Queue Reduction
          </p>
        </div>

        {/* Metric 3: Throughput */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Average Throughput</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-300">{activeSim.after_throughput_vpm} veh/min</span>
            <span className="text-xs line-through text-slate-500">{activeSim.before_throughput_vpm} veh/min</span>
          </div>
          <p className="text-xs font-bold text-indigo-400">
            +{activeSim.throughput_change_pct}% Throughput Increase
          </p>
        </div>
      </div>

      {/* Primary Chart (Requirement 3): Average Vehicle Delay Over Time (Peak Window) */}
      <div className="p-6 rounded-2xl bg-[#090d16] border border-slate-800 space-y-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400 shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Simulated Average Vehicle Delay Over Time (Peak Window)
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Comparing minute-by-minute average vehicle delay (seconds per vehicle) under current timing (before) vs recommended timing (after)
          </p>
        </div>

        {/* Recharts Chart with Y-axis = Average Vehicle Delay (0s, 800s, 1600s, 2400s, 3200s) */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={activeSim.timeSeries} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={true} horizontal={true} />
              <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 11, fill: '#94a3b8' }} dy={5} />
              <YAxis
                stroke="#475569"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickFormatter={(val) => `${val}s`}
                domain={[0, 'auto']}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#0b1329', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                formatter={(value: any, name: any) => [
                  `${value} seconds`,
                  name === 'Current Timing Delay (Before)' ? 'Current Timing (Before)' : 'Recommended Timing (After)',
                ]}
              />
              <Legend
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ paddingTop: '16px', fontSize: '12px', fontWeight: 600 }}
              />
              <Line
                type="monotone"
                dataKey="before_delay_sec"
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={{ r: 2, fill: '#f43f5e' }}
                activeDot={{ r: 6, fill: '#f43f5e' }}
                name="Current Timing Delay (Before)"
              />
              <Line
                type="monotone"
                dataKey="after_delay_sec"
                stroke="#34d399"
                strokeWidth={2.5}
                dot={{ r: 2, fill: '#34d399' }}
                activeDot={{ r: 6, fill: '#34d399' }}
                name="Recommended Timing Delay (After)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Before vs After Summary Table */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-slate-100">
          Simulation Comparison Summary Table ({activeSim.intersection_name})
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold text-[11px] border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Performance Metric</th>
                <th className="px-4 py-3">Current Signal Timing (Before)</th>
                <th className="px-4 py-3">Recommended Timing (After)</th>
                <th className="px-4 py-3">Estimated Delta (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              <tr>
                <td className="px-4 py-3 text-slate-200">Average Vehicle Delay</td>
                <td className="px-4 py-3 text-rose-400 font-bold">{activeSim.before_avg_delay_sec} sec</td>
                <td className="px-4 py-3 text-emerald-400 font-bold">{activeSim.after_avg_delay_sec} sec</td>
                <td className="px-4 py-3 text-emerald-400 font-bold">{activeSim.delay_change_pct}%</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-200">Maximum Queue Length</td>
                <td className="px-4 py-3 text-rose-400 font-bold">{activeSim.before_max_queue_veh} vehicles</td>
                <td className="px-4 py-3 text-cyan-400 font-bold">{activeSim.after_max_queue_veh} vehicles</td>
                <td className="px-4 py-3 text-cyan-400 font-bold">{activeSim.queue_change_pct}%</td>
              </tr>
              <tr>
                <td className="px-4 py-3 text-slate-200">Intersection Throughput</td>
                <td className="px-4 py-3 text-slate-400">{activeSim.before_throughput_vpm} veh/min</td>
                <td className="px-4 py-3 text-indigo-300 font-bold">{activeSim.after_throughput_vpm} veh/min</td>
                <td className="px-4 py-3 text-indigo-300 font-bold">+{activeSim.throughput_change_pct}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
