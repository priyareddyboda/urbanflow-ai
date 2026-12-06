import React from 'react';
import {
  LayoutDashboard,
  Upload,
  Camera,
  BarChart3,
  AlertTriangle,
  Sliders,
  PlaySquare,
  MapPin,
  Sparkles,
  FileText,
  Info,
  FileSpreadsheet,
} from 'lucide-react';

export type TabType =
  | 'image-analysis'
  | 'overview'
  | 'upload'
  | 'analysis'
  | 'bottlenecks'
  | 'signal'
  | 'simulation'
  | 'map'
  | 'ai'
  | 'reports'
  | 'assumptions';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  bottleneckCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  bottleneckCount,
}) => {
  const menuItems = [
    {
      id: 'image-analysis',
      label: 'Image Traffic Analysis',
      icon: Camera,
      badge: 'AI Vision',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    },
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'signal', label: 'Signal Optimization', icon: Sliders },
    { id: 'upload', label: '24-Hour Image Dataset', icon: Upload },
    { id: 'analysis', label: 'Traffic Analytics', icon: BarChart3 },
    {
      id: 'bottlenecks',
      label: 'Bottlenecks',
      icon: AlertTriangle,
      badge: bottleneckCount > 0 ? `${bottleneckCount}` : undefined,
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    },
    { id: 'simulation', label: 'Simulation', icon: PlaySquare },
    { id: 'map', label: 'Map View', icon: MapPin },
    { id: 'ai', label: 'AI Insights', icon: Sparkles },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'assumptions', label: 'Assumptions', icon: Info },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Navigation
        </div>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-xs font-bold rounded-full border ${item.badgeColor}`}
                    title={`${item.badge} detected bottlenecks`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Mode Footer */}
      <div className="mt-8 pt-4 border-t border-slate-800/80">
        <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs space-y-1">
          <div className="flex items-center justify-between text-slate-300 font-medium">
            <span>Location Mode</span>
            <span className="text-cyan-400 font-semibold">Hyderabad Metropolitan</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Offline traffic analytics, Webster green-split recommendations, and queue simulation.
          </p>
        </div>
      </div>
    </aside>
  );
};
