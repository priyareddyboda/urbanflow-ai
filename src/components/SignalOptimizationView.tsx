import React, { useState, useMemo, useEffect } from 'react';
import { SignalRecommendation, TrafficRecord } from '../types';
import { calculateTimePeriodGreenSplits } from '../utils/signalOptimizer';
import { Sliders, ArrowRight, CheckCircle2, RefreshCw, Zap, ShieldAlert, Sparkles, Clock, Activity, Compass } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface SignalOptimizationViewProps {
  recommendations: SignalRecommendation[];
  records?: TrafficRecord[];
  onCycleTimeChange?: (cycleSec: number) => void;
}

const APPROACH_CONFIGS = [
  {
    key: 'North' as const,
    name: 'North Approach',
    color: '#38bdf8',
    gradientId: 'gradNorth',
    badgeBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    directionLabel: 'Northbound Traffic',
  },
  {
    key: 'South' as const,
    name: 'South Approach',
    color: '#34d399',
    gradientId: 'gradSouth',
    badgeBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    directionLabel: 'Southbound Traffic',
  },
  {
    key: 'East' as const,
    name: 'East Approach',
    color: '#fbbf24',
    gradientId: 'gradEast',
    badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    directionLabel: 'Eastbound Traffic',
  },
  {
    key: 'West' as const,
    name: 'West Approach',
    color: '#818cf8',
    gradientId: 'gradWest',
    badgeBg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    directionLabel: 'Westbound Traffic',
  },
];

export const SignalOptimizationView: React.FC<SignalOptimizationViewProps> = ({
  recommendations,
  records = [],
}) => {
  const [selectedIntId, setSelectedIntId] = useState<string>(
    recommendations[0]?.intersection_id || 'HYD-INT-01'
  );
  const [cycleTime, setCycleTime] = useState<number>(120);

  // Auto-sync selected ID if recommendations change (e.g. after CSV upload)
  useEffect(() => {
    if (recommendations.length > 0 && !recommendations.some((r) => r.intersection_id === selectedIntId)) {
      setSelectedIntId(recommendations[0].intersection_id);
    }
  }, [recommendations, selectedIntId]);

  const selectedRec = recommendations.find((r) => r.intersection_id === selectedIntId) || recommendations[0];

  const timeSeriesData = useMemo(() => {
    if (!records || records.length === 0 || !selectedIntId) return [];
    return calculateTimePeriodGreenSplits(records, selectedIntId, cycleTime);
  }, [records, selectedIntId, cycleTime]);

  if (!selectedRec) return null;

  const currentG = selectedRec.current_timing;
  const recG = selectedRec.recommended_timing;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Signal Timing Optimization (Webster Method)</h2>
        <p className="text-xs text-slate-400 mt-1">
          Critical-movement green split allocation balancing volume-to-capacity ratios under fixed-cycle constraints.
        </p>
      </div>

      {/* Intersection Selection Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {recommendations.map((rec) => {
          const isSelected = rec.intersection_id === selectedIntId;
          return (
            <button
              key={rec.intersection_id}
              onClick={() => setSelectedIntId(rec.intersection_id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {rec.intersection_name}
            </button>
          );
        })}
      </div>

      {/* 4 Separate Directional Signal Optimization Graphs */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-cyan-400 shrink-0" />
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Directional Recommended Green Signal Time ({selectedRec.intersection_name})
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Individual 24-hour directional green signal allocation graphs calculated using Webster's method
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {timeSeriesData.length} Time Periods (24h)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {APPROACH_CONFIGS.map((app) => {
            const vals = timeSeriesData.map((d) => d[app.key]);
            const avgVal = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
            const maxVal = vals.length > 0 ? Math.max(...vals) : 0;
            const minVal = vals.length > 0 ? Math.min(...vals) : 0;

            return (
              <div
                key={app.key}
                className="p-5 rounded-2xl bg-[#090d16] border border-slate-800 space-y-3 shadow-xl hover:border-slate-700/80 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${app.badgeBg}`}>
                      {app.key}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{app.name}</h4>
                      <p className="text-[11px] text-slate-400">{app.directionLabel}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-mono text-slate-400">
                      Avg: <strong className="text-white">{avgVal}s</strong> | Peak: <strong className="text-white">{maxVal}s</strong> | Min: <strong className="text-white">{minVal}s</strong>
                    </div>
                  </div>
                </div>

                <div className="h-56 w-full pt-1">
                  {timeSeriesData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={timeSeriesData} margin={{ top: 10, right: 15, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis
                          dataKey="time"
                          stroke="#475569"
                          tick={{ fontSize: 10, fill: '#94a3b8' }}
                          dy={5}
                        />
                        <YAxis
                          stroke="#475569"
                          tick={{ fontSize: 10, fill: '#94a3b8' }}
                          tickFormatter={(val) => `${val}s`}
                          domain={[0, 'auto']}
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0b1329', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                          labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                          formatter={(val: any) => [`${val} seconds (Green Signal ON)`, `${app.name}`]}
                          labelFormatter={(label) => `Time of Day: ${label}`}
                        />
                        <Bar
                          dataKey={app.key}
                          fill={app.color}
                          radius={[4, 4, 0, 0]}
                          maxBarSize={20}
                          name={app.name}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      No historical traffic data available for this junction.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Controls & Selected Intersection Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Timing Comparison Cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Intersection Header Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Selected Signal Controller</span>
              <h3 className="text-lg font-bold text-white">{selectedRec.intersection_name}</h3>
              <p className="text-xs text-slate-400 mt-0.5">Critical Movement: <strong className="text-indigo-300">{selectedRec.critical_movement}</strong></p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Confidence: {selectedRec.confidence}
              </span>
            </div>
          </div>

          {/* Timing Comparison Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Current Timing Card */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-slate-300">Current Signal Timing</h4>
                <span className="text-xs text-slate-500 font-mono">Total Cycle: {currentG.total_cycle_sec}s</span>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'North Approach', green: currentG.north_green },
                  { name: 'South Approach', green: currentG.south_green },
                  { name: 'East Approach', green: currentG.east_green },
                  { name: 'West Approach', green: currentG.west_green },
                ].map((app) => (
                  <div key={app.name} className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>{app.name}</span>
                      <strong className="text-slate-200">{app.green} sec green</strong>
                    </div>
                    <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-slate-600 h-full rounded-full" style={{ width: `${(app.green / 60) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between">
                <span>Yellow: {currentG.yellow_sec}s/phase</span>
                <span>All-Red: {currentG.all_red_sec}s/phase</span>
              </div>
            </div>

            {/* Recommended Timing Card */}
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-indigo-500/40 space-y-4 shadow-xl shadow-indigo-500/10 relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-1.5 text-cyan-400">
                  <Sparkles className="w-4 h-4" />
                  <h4 className="text-sm font-bold text-white">Recommended Split (Webster)</h4>
                </div>
                <span className="text-xs text-cyan-300 font-bold font-mono">Total Cycle: {recG.total_cycle_sec}s</span>
              </div>

              <div className="space-y-3">
                {[
                  { name: 'North Approach', green: recG.north_green, orig: currentG.north_green },
                  { name: 'South Approach', green: recG.south_green, orig: currentG.south_green },
                  { name: 'East Approach', green: recG.east_green, orig: currentG.east_green },
                  { name: 'West Approach', green: recG.west_green, orig: currentG.west_green },
                ].map((app) => {
                  const delta = app.green - app.orig;
                  return (
                    <div key={app.name} className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-200">
                        <span>{app.name}</span>
                        <div className="flex items-center gap-1">
                          <strong className="text-cyan-400">{app.green} sec green</strong>
                          {delta !== 0 && (
                            <span className={`text-[10px] font-bold ${delta > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              ({delta > 0 ? `+${delta}` : delta}s)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${delta > 0 ? 'bg-gradient-to-r from-indigo-500 to-cyan-400' : 'bg-slate-700'}`}
                          style={{ width: `${(app.green / 60) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
                <span>Yellow: {recG.yellow_sec}s/phase</span>
                <span>All-Red: {recG.all_red_sec}s/phase</span>
              </div>
            </div>
          </div>

          {/* Rationale Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Optimization Rationale</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{selectedRec.rationale}</p>
          </div>
        </div>

        {/* Right Col: Controls & Corridor Suggestion */}
        <div className="space-y-6">
          {/* Interactive Cycle Configurator */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Signal Cycle Configurator</h3>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Total Cycle Length:</span>
                <strong className="text-cyan-400 font-mono">{cycleTime} seconds</strong>
              </div>
              <input
                type="range"
                min="60"
                max="180"
                step="10"
                value={cycleTime}
                onChange={(e) => setCycleTime(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>60s (Min)</span>
                <span>120s (Standard)</span>
                <span>180s (Max)</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5 text-slate-400">
              <div className="flex justify-between">
                <span>Lost Time (Yellow + All-Red):</span>
                <strong className="text-slate-200 font-mono">16 sec</strong>
              </div>
              <div className="flex justify-between">
                <span>Available Green Budget:</span>
                <strong className="text-emerald-400 font-mono">{cycleTime - 16} sec</strong>
              </div>
              <div className="flex justify-between">
                <span>Min Green Constraint:</span>
                <strong className="text-slate-200 font-mono">15 sec</strong>
              </div>
            </div>
          </div>

          {/* Corridor Coordination Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Corridor Offset Suggestion</span>
            <h4 className="text-sm font-bold text-white">Hyderabad Arterial Synchronization</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedRec.corridor_coordination}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
