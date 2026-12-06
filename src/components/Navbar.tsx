import React from 'react';
import { Activity, RefreshCw, Cpu, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  onLoadDemo: () => void;
  recordCount: number;
  intersectionCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onLoadDemo,
  recordCount,
  intersectionCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Brand & Badge */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 p-0.5 shadow-lg shadow-indigo-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <Activity className="w-5 h-5 text-cyan-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg font-bold text-slate-100 tracking-tight">
              UrbanFlow <span className="text-cyan-400 font-extrabold">AI</span>
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Traffic Congestion Analyzer & Signal Timing Recommendation
          </p>
        </div>
      </div>

      {/* Dataset status & Quick Actions */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300">
          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>
            <strong className="text-slate-100">{intersectionCount}</strong> Intersections ({recordCount} Records)
          </span>
        </div>

        <button
          onClick={onLoadDemo}
          className="px-3.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-medium flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
          title="Reload Hyderabad Demo Synthetic Dataset"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </header>
  );
};
