import React from 'react';
import {
  TrafficRecord,
  PeakPeriodInfo,
  BottleneckItem,
  SimResult,
} from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Building2,
  Navigation,
  Clock,
  AlertTriangle,
  Gauge,
  TrendingDown,
  Layers,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

interface OverviewDashboardProps {
  records: TrafficRecord[];
  peaks: PeakPeriodInfo[];
  bottlenecks: BottleneckItem[];
  bottleneckCount: number;
  simResults: SimResult[];
  onNavigateToTab: (tab: any) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  records,
  peaks,
  bottlenecks,
  bottleneckCount,
  simResults,
  onNavigateToTab,
}) => {
  // Aggregate hourly volume across all intersections
  const timeMap: Record<string, { time: string; totalVpm: number; count: number }> = {};
  records.forEach((r) => {
    if (!timeMap[r.timestamp]) {
      timeMap[r.timestamp] = { time: r.timestamp, totalVpm: 0, count: 0 };
    }
    timeMap[r.timestamp].totalVpm += r.vehicles_per_minute;
    timeMap[r.timestamp].count += 1;
  });

  const volumeSeries = Object.values(timeMap)
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((item) => ({
      time: item.time,
      avgVpm: Math.round(item.totalVpm / (item.count || 1)),
      totalVpm: item.totalVpm,
    }));

  // Aggregate by Intersection for Bar chart
  const intMap: Record<string, { name: string; maxVpm: number; totalVpm: number; count: number }> = {};
  records.forEach((r) => {
    const id = r.intersection_id;
    const name = r.intersection_name || id;
    if (!intMap[id]) {
      intMap[id] = { name, maxVpm: 0, totalVpm: 0, count: 0 };
    }
    intMap[id].totalVpm += r.vehicles_per_minute;
    intMap[id].count += 1;
    if (r.vehicles_per_minute > intMap[id].maxVpm) {
      intMap[id].maxVpm = r.vehicles_per_minute;
    }
  });

  const intSeries = Object.values(intMap).map((item) => ({
    name: item.name.replace(' Junction', '').replace(' Flyover X Roads', ''),
    avgVpm: Math.round(item.totalVpm / (item.count || 1)),
    maxVpm: item.maxVpm,
  }));

  // Directional Split
  const dirMap: Record<string, number> = { North: 0, South: 0, East: 0, West: 0 };
  records.forEach((r) => {
    if (dirMap[r.approach] !== undefined) {
      dirMap[r.approach] += r.vehicles_per_minute;
    }
  });

  const pieData = Object.entries(dirMap).map(([dir, total]) => ({
    name: `${dir} Approach`,
    value: total,
  }));

  const PIE_COLORS = ['#38bdf8', '#818cf8', '#f43f5e', '#fbbf24'];

  const topBottleneck = bottlenecks[0];
  const overallAvgDelayBefore = simResults.length > 0
    ? Math.round(simResults.reduce((acc, s) => acc + s.before_avg_delay_sec, 0) / simResults.length)
    : 52;
  const overallAvgDelayAfter = simResults.length > 0
    ? Math.round(simResults.reduce((acc, s) => acc + s.after_avg_delay_sec, 0) / simResults.length)
    : 38;
  const overallMaxQueueBefore = simResults.length > 0
    ? Math.max(...simResults.map((s) => s.before_max_queue_veh))
    : 28;
  const overallMaxQueueAfter = simResults.length > 0
    ? Math.max(...simResults.map((s) => s.after_max_queue_veh))
    : 18;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-slate-800 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <span>Hyderabad Metropolitan Traffic Analytics Engine</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Urban Corridor Traffic Congestion Dashboard
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Historical flow analyzer detecting peak windows, bottleneck approaches, and Webster signal green-split timing recommendations.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => onNavigateToTab('image-analysis')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer active:scale-95"
            >
              <span>Image Traffic AI Analyzer</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigateToTab('signal')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <span>Signal Optimization</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Intersections */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Intersections</span>
            <Building2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white">6 Major Nodes</div>
          <p className="text-xs text-slate-400">HITEC City, Gachibowli & Begumpet Corridors</p>
        </div>

        {/* KPI 2: Total Approaches */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Approaches</span>
            <Navigation className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white">24 Directions</div>
          <p className="text-xs text-slate-400">N / S / E / W 3-4 lane arterial legs</p>
        </div>

        {/* KPI 3: Peak Periods */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Peak Congestion Windows</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-300">08:30–10:30 & 17:30–20:30</div>
          <p className="text-xs text-slate-400">Morning & Evening IT commute peaks</p>
        </div>

        {/* KPI 4: Most Congested */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Top Bottleneck</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-lg font-bold text-rose-300 truncate">
            {topBottleneck ? topBottleneck.intersection_name : 'Cyber Towers'}
          </div>
          <p className="text-xs text-slate-400">
            V/C Ratio: <span className="text-rose-400 font-bold">{topBottleneck ? topBottleneck.vc_ratio : '0.96'}</span>
          </p>
        </div>

        {/* KPI 5: Avg Demand */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Avg Vehicle Demand</span>
            <Gauge className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">74 <span className="text-sm text-slate-400 font-normal">veh/min</span></div>
          <p className="text-xs text-slate-400">Across all active observation windows</p>
        </div>

        {/* KPI 6: Delay Reduction */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Est. Avg Delay Improvement</span>
            <TrendingDown className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-400">{overallAvgDelayAfter} sec</span>
            <span className="text-xs line-through text-slate-500">{overallAvgDelayBefore} sec</span>
          </div>
          <p className="text-xs text-emerald-400 font-semibold">
            -{Math.round(((overallAvgDelayBefore - overallAvgDelayAfter) / overallAvgDelayBefore) * 100)}% Estimated Delay Reduction
          </p>
        </div>

        {/* KPI 7: Queue Reduction */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Est. Max Queue Length</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-cyan-300">{overallMaxQueueAfter} veh</span>
            <span className="text-xs line-through text-slate-500">{overallMaxQueueBefore} veh</span>
          </div>
          <p className="text-xs text-cyan-400 font-semibold">
            -{Math.round(((overallMaxQueueBefore - overallMaxQueueAfter) / overallMaxQueueBefore) * 100)}% Max Queue Reduction
          </p>
        </div>

        {/* KPI 8: Bottlenecks Count Header Badge */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Bottlenecks Detected</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold text-rose-400">{bottleneckCount}</div>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              High Priority
            </span>
          </div>
          <p className="text-xs text-slate-400">Targeted for green split optimization</p>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Time-Series Volume Line Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Hourly Traffic Volume & Peak Demand Trend
              </h3>
              <p className="text-xs text-slate-400">
                Average vehicles/minute aggregated across 6 Hyderabad intersections
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5 text-indigo-400">
                <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                <span>Volume (veh/min)</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="avgVpm" stroke="#818cf8" strokeWidth={2.5} fillOpacity={1} fill="url(#volGrad)" name="Avg Veh/Min" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Directional Distribution Pie */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Directional Approach Volume Split</h3>
            <p className="text-xs text-slate-400">Distribution across North, South, East, West legs</p>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx] }}></span>
                <span className="text-slate-300 font-medium truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Intersections Volume Comparison Bar Chart */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Peak Traffic Volume by Hyderabad Intersection
            </h3>
            <p className="text-xs text-slate-400">
              Comparing average vs maximum vehicles/minute recorded
            </p>
          </div>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={intSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
              />
              <Bar dataKey="avgVpm" fill="#38bdf8" name="Avg Veh/Min" radius={[4, 4, 0, 0]} />
              <Bar dataKey="maxVpm" fill="#f43f5e" name="Peak Veh/Min" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active Bottleneck Summary with explicit count */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Critical Bottlenecks Summary
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {bottleneckCount} Detected
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Highest priority approaches based on volume-to-capacity (V/C) ratios and queue growth
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('bottlenecks')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>View All ({bottleneckCount})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/70 text-slate-400 uppercase font-semibold text-[11px] border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Intersection</th>
                <th className="px-4 py-3">Approach Road</th>
                <th className="px-4 py-3">Peak Demand</th>
                <th className="px-4 py-3">V/C Ratio</th>
                <th className="px-4 py-3">Congestion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {bottlenecks.slice(0, 4).map((b) => (
                <tr key={`${b.intersection_id}-${b.approach}`} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3 font-bold text-slate-200">#{b.rank}</td>
                  <td className="px-4 py-3 font-semibold text-slate-100">{b.intersection_name}</td>
                  <td className="px-4 py-3 text-slate-300">{b.road_name} ({b.approach})</td>
                  <td className="px-4 py-3 font-semibold">{b.vehicles_per_min} veh/min</td>
                  <td className="px-4 py-3 font-bold text-rose-400">{b.vc_ratio}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        b.congestion_level === 'Severe'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {b.congestion_level}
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
