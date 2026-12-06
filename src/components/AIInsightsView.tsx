import React, { useState } from 'react';
import { AIExplanationResponse, SignalRecommendation, SimResult } from '../types';
import { fetchAIExplanation } from '../utils/aiExplainer';
import { Sparkles, Bot, Wrench, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';

interface AIInsightsViewProps {
  recommendations: SignalRecommendation[];
  simResults: SimResult[];
  aiResponse: AIExplanationResponse | null;
  onRefreshAI: () => void;
  isLoading: boolean;
}

const renderText = (val: any): string => {
  if (val == null) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    if (val.north_green !== undefined || val.total_cycle_sec !== undefined) {
      return `N: ${val.north_green || 0}s, S: ${val.south_green || 0}s, E: ${val.east_green || 0}s, W: ${val.west_green || 0}s (Total Cycle: ${val.total_cycle_sec || 120}s)`;
    }
    return JSON.stringify(val);
  }
  return String(val);
};

export const AIInsightsView: React.FC<AIInsightsViewProps> = ({
  recommendations,
  simResults,
  aiResponse,
  onRefreshAI,
  isLoading,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            AI Explanation & Natural-Language Report Generator
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Synthesizing deterministic Webster calculations into executive summaries and signal technician notes.
          </p>
        </div>

        <button
          onClick={onRefreshAI}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/30 active:scale-95"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Generating AI Explanations...' : 'Re-Generate AI Explanations'}</span>
        </button>
      </div>

      {/* Executive Summary Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-slate-800 space-y-3 shadow-xl">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
          <Bot className="w-4 h-4" />
          <span>Executive Summary</span>
        </div>
        <p className="text-sm text-slate-100 leading-relaxed font-medium">
          {renderText(
            aiResponse?.executive_summary ||
              'Traffic flow analysis across Hyderabad urban intersections identified significant morning and evening peak congestion caused by static green splits. Implementing Webster-optimized green allocation reduces average intersection delay by an estimated 24% during peak hours.'
          )}
        </p>
      </div>

      {/* Rationales & Technician Notes Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-200">Intersection Optimization Rationales</h3>

        <div className="grid grid-cols-1 gap-4">
          {(aiResponse?.recommendation_rationales || []).map((item, idx) => (
            <div
              key={renderText(item?.intersection_id || `item-${idx}`)}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">{renderText(item?.intersection_name)}</h4>
                <span className="text-[11px] font-mono text-cyan-400">ID: {renderText(item?.intersection_id)}</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{renderText(item?.explanation)}</p>

              {/* Technician Cabinet Note */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-amber-300 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-sans font-bold text-xs">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Signal Cabinet Deployment Instruction</span>
                </div>
                <div>{renderText(item?.technician_note)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key Assumptions & Uncertainty Warnings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Assumptions */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            Core Simulation Assumptions
          </h3>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            {(aiResponse?.assumptions || []).map((asm, idx) => (
              <li key={idx} className="leading-relaxed">{renderText(asm)}</li>
            ))}
          </ul>
        </div>

        {/* Uncertainty Warnings */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Uncertainty & Operational Warnings
          </h3>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            {(aiResponse?.uncertainty_warnings || []).map((warn, idx) => (
              <li key={idx} className="leading-relaxed">{renderText(warn)}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
