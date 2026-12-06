import React from 'react';
import { Info, ShieldAlert, CheckCircle2, Calculator, Layers, Cpu, Compass } from 'lucide-react';

export const AssumptionsView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          System Assumptions & Engineering Guardrails
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Full technical transparency regarding mathematical formulas, simulation parameters, and operational boundaries.
        </p>
      </div>

      {/* Relevant Formulas & Mathematical Models Section */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Traffic Signal Engineering & Optimization Formulas
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-semibold">
            Webster & HCM 2016 Standards
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Formula 1: Webster Optimum Cycle Length */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono">Formula 01</span>
              <span className="text-[11px] text-slate-400 font-medium">Cycle Determination</span>
            </div>
            <h4 className="text-sm font-bold text-white">Webster's Optimum Signal Cycle Length (C_opt)</h4>
            
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-center text-emerald-400 font-bold text-sm sm:text-base">
              C_opt = (1.5 * L + 5) / (1 - Y)
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Calculates the minimum delay cycle length based on total lost time per cycle (L) and total critical flow ratio (Y).
            </p>

            <div className="text-[11px] text-slate-300 space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80 font-mono">
              <div><strong className="text-cyan-300">L</strong> = Total lost time per cycle = Σ l_i + R (default: 8 sec)</div>
              <div><strong className="text-cyan-300">Y</strong> = Sum of critical phase ratios = Σ (q_i / s_i)</div>
              <div><strong className="text-cyan-300">q_i</strong> = Critical approach demand volume (veh/hr)</div>
              <div><strong className="text-cyan-300">s_i</strong> = Saturation flow rate = 1,680 veh/hr/lane (28 vpm)</div>
            </div>
          </div>

          {/* Formula 2: Proportional Green Time Allocation */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 font-mono">Formula 02</span>
              <span className="text-[11px] text-slate-400 font-medium">Phase Allocation</span>
            </div>
            <h4 className="text-sm font-bold text-white">Webster Proportional Green Split Allocation (g_i)</h4>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-center text-indigo-300 font-bold text-sm sm:text-base">
              g_i = ( y_i / Y ) * ( C_opt - L )
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Distributes available effective green time among signal phases proportional to each approach leg's critical volume ratio (y_i).
            </p>

            <div className="text-[11px] text-slate-300 space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80 font-mono">
              <div><strong className="text-indigo-300">g_i</strong> = Effective green time allocated to phase i</div>
              <div><strong className="text-indigo-300">y_i</strong> = Phase flow ratio = q_i / s_i</div>
              <div><strong className="text-indigo-300">Guardrails</strong> = Enforced min 15s green, max 65s green</div>
            </div>
          </div>

          {/* Formula 3: Volume-to-Capacity Ratio */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">Formula 03</span>
              <span className="text-[11px] text-slate-400 font-medium">Bottleneck Analysis</span>
            </div>
            <h4 className="text-sm font-bold text-white">Volume-to-Capacity Ratio (V/C or X_i)</h4>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-center text-amber-300 font-bold text-sm sm:text-base">
              X_i = V_i / c_i = V_i / ( s_i * (g_i / C) )
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Measures degree of saturation for approach leg i. Ratios exceeding 0.85 indicate severe congestion risk.
            </p>

            <div className="text-[11px] text-slate-300 space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80 font-mono">
              <div><strong className="text-amber-300">V_i</strong> = Approach hourly volume (veh/hr)</div>
              <div><strong className="text-amber-300">c_i</strong> = Approach effective capacity = s_i * (g_i / C)</div>
              <div><strong className="text-amber-300">X_i ≥ 0.90</strong> = Flags severe intersection bottleneck</div>
            </div>
          </div>

          {/* Formula 4: Webster 2-Term Delay Model */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">Formula 04</span>
              <span className="text-[11px] text-slate-400 font-medium">Delay Simulation</span>
            </div>
            <h4 className="text-sm font-bold text-white">Webster Two-Term Vehicle Delay Model (d)</h4>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-center text-emerald-400 font-bold text-xs sm:text-sm">
              d = [ C*(1-λ)² / 2*(1-λ*X) ] + [ X² / 2*q*(1-X) ]
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Computes average delay per vehicle (seconds) as the sum of uniform red-phase delay (Term 1) and random arrival queue delay (Term 2).
            </p>

            <div className="text-[11px] text-slate-300 space-y-1 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80 font-mono">
              <div><strong className="text-emerald-300">λ</strong> = Green time ratio = g_i / C</div>
              <div><strong className="text-emerald-300">X</strong> = Degree of saturation = V_i / c_i</div>
              <div><strong className="text-emerald-300">q</strong> = Arrival rate in vehicles per second = V_i / 3600</div>
            </div>
          </div>

          {/* Formula 5: Cumulative Queue Accumulation Dynamics */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3 lg:col-span-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono">Formula 05</span>
              <span className="text-[11px] text-slate-400 font-medium">Time-Series Microsimulation</span>
            </div>
            <h4 className="text-sm font-bold text-white">Shockwave Queue Accumulation & Peak Delay Graphing (Q_t, D_cum,t)</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs sm:text-sm">
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center text-cyan-300 font-bold">
                Q_t = max(0, Q_t-1 + (V_t - c_eff) * Δt)
              </div>
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center text-emerald-300 font-bold">
                D_cum,t = D_cum,t-1 + (d_t + (Q_t * Δt) / c_eff)
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Simulates minute-by-minute queue shockwaves during peak demand periods. When minute demand (V_t) exceeds capacity (c_eff), excess vehicles queue into Q_t, driving up cumulative delay (D_cum,t) plotted on the simulation chart.
            </p>
          </div>
        </div>
      </div>

      {/* Key Assumptions List */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Key Modeling Assumptions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white">1. Recurrent Traffic Demand</h4>
            <p className="text-slate-400 leading-relaxed">
              Historical traffic counts (vehicles/min) are assumed to represent typical recurrent demand patterns for similar day-of-week and time-of-day windows.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white">2. Saturation Flow Parameters</h4>
            <p className="text-slate-400 leading-relaxed">
              Saturation flow rate is modeled at 28 vehicles/minute/lane (1,680 vehicles/hour/lane) assuming standard dry weather and urban passenger car equivalents.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white">3. Webster Signal Optimization</h4>
            <p className="text-slate-400 leading-relaxed">
              Green times are reallocated proportionally based on critical movement volume-to-capacity ratios, bound by minimum (15s) and maximum (65s) green constraints.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white">4. Simplified Queue Dynamics</h4>
            <p className="text-slate-400 leading-relaxed">
              Queue length and delay are calculated using a 2-term Webster delay formula with M/M/1-style platoon clearance approximations.
            </p>
          </div>
        </div>
      </div>

      {/* System Guardrails & Disclaimers */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          Constraints & Operational Disclaimers
        </h3>

        <ul className="text-xs text-slate-300 space-y-2.5 list-disc list-inside">
          <li className="leading-relaxed">
            <strong className="text-white">Offline Analysis Only:</strong> This tool produces offline signal timing recommendations for traffic technicians. It does NOT interface with or control live traffic signal hardware in real time.
          </li>
          <li className="leading-relaxed">
            <strong className="text-white">No Guaranteed Improvements:</strong> Performance metrics (delay, queue length, throughput) are estimates generated from a simplified queue model and do not guarantee exact real-world results.
          </li>
          <li className="leading-relaxed">
            <strong className="text-white">Synthetic Data Flag:</strong> Turning ratios and corridor linkages may rely on synthetic estimates where field counts were unavailable. Field audits should precede signal cabinet updates.
          </li>
          <li className="leading-relaxed">
            <strong className="text-white">Weather & Incident Variance:</strong> Unplanned roadwork or severe weather conditions will alter actual saturation flows and require manual timing overrides.
          </li>
        </ul>
      </div>
    </div>
  );
};
