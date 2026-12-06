import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { HYDERABAD_INTERSECTIONS } from '../data/demoDataset';
import { BottleneckItem, SignalRecommendation } from '../types';
import { MapPin, Navigation, AlertTriangle, Sliders, Layers } from 'lucide-react';

interface MapViewProps {
  bottlenecks: BottleneckItem[];
  recommendations: SignalRecommendation[];
  onSelectIntersection?: (id: string) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  bottlenecks,
  recommendations,
  onSelectIntersection,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Destroy prior map instance if existing
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Initialize Leaflet map centered on Hyderabad
    const map = L.map(mapContainerRef.current, {
      center: [17.42, 78.43],
      zoom: 12,
      zoomControl: true,
    });

    mapInstanceRef.current = map;

    // Dark carto tile layer for sleek UI
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
    }).addTo(map);

    // Add markers for each Hyderabad intersection
    HYDERABAD_INTERSECTIONS.forEach((intersection) => {
      const bMatches = bottlenecks.filter((b) => b.intersection_id === intersection.id);
      const topB = bMatches[0];
      const rec = recommendations.find((r) => r.intersection_id === intersection.id);

      const vcRatio = topB ? topB.vc_ratio : 0.75;
      let colorClass = 'bg-emerald-500 border-emerald-300 shadow-emerald-500/50';
      let statusLabel = '🟢 Low Congestion';

      if (vcRatio >= 0.92) {
        colorClass = 'bg-rose-500 border-rose-300 shadow-rose-500/50 animate-bounce';
        statusLabel = '🔴 Severe Bottleneck';
      } else if (vcRatio >= 0.82) {
        colorClass = 'bg-orange-500 border-orange-300 shadow-orange-500/50';
        statusLabel = '🟠 High Congestion';
      } else if (vcRatio >= 0.65) {
        colorClass = 'bg-amber-500 border-amber-300 shadow-amber-500/50';
        statusLabel = '🟡 Moderate Traffic';
      }

      // Custom divIcon
      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div class="w-8 h-8 rounded-full ${colorClass} border-2 flex items-center justify-center text-slate-950 font-bold text-xs shadow-lg cursor-pointer">
                 <span class="w-3 h-3 rounded-full bg-white"></span>
               </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const popupContent = `
        <div style="font-family: system-ui, sans-serif; color: #f8fafc; padding: 4px;">
          <div style="font-size: 11px; font-weight: bold; color: #38bdf8; text-transform: uppercase;">${intersection.area}, Hyderabad</div>
          <div style="font-size: 14px; font-weight: bold; margin-bottom: 4px; color: #ffffff;">${intersection.name}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-bottom: 8px;">${intersection.corridor}</div>
          
          <div style="background: #0f172a; padding: 8px; rounded-radius: 6px; border: 1px solid #334155; font-size: 11px; margin-bottom: 8px;">
            <div style="display: justify; justify-content: space-between;">
              <span>Peak V/C Ratio:</span> <strong style="color: #f43f5e;">${vcRatio}</strong>
            </div>
            <div style="display: justify; justify-content: space-between; margin-top: 2px;">
              <span>Status:</span> <strong style="color: #f8fafc;">${statusLabel}</strong>
            </div>
          </div>

          ${
            rec
              ? `<div style="font-size: 11px; color: #cbd5e1; margin-bottom: 4px;">
                  <strong>Recommended Split:</strong> N:${rec.recommended_timing.north_green}s, S:${rec.recommended_timing.south_green}s, E:${rec.recommended_timing.east_green}s, W:${rec.recommended_timing.west_green}s
                 </div>`
              : ''
          }
        </div>
      `;

      L.marker([intersection.lat, intersection.lng], { icon: customIcon })
        .addTo(map)
        .bindPopup(popupContent);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [bottlenecks, recommendations]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Geographic Corridor Map (Hyderabad Metropolitan Area)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Interactive map visualizing intersection node congestion severities and arterial corridor linkages.
        </p>
      </div>

      {/* Legend & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-semibold text-slate-300">Congestion Levels:</span>
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
            <span>🟢 Low (&lt;0.65 V/C)</span>
          </div>
          <div className="flex items-center gap-1.5 text-amber-400">
            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
            <span>🟡 Moderate (0.65–0.81 V/C)</span>
          </div>
          <div className="flex items-center gap-1.5 text-orange-400">
            <span className="w-3 h-3 rounded-full bg-orange-500"></span>
            <span>🟠 High (0.82–0.91 V/C)</span>
          </div>
          <div className="flex items-center gap-1.5 text-rose-400">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
            <span>🔴 Severe (≥0.92 V/C)</span>
          </div>
        </div>

        <div className="text-slate-400">
          Centered on: <strong className="text-cyan-400">Greater Hyderabad (6 Signalized Intersections)</strong>
        </div>
      </div>

      {/* Leaflet Map Canvas Container */}
      <div className="rounded-2xl border border-slate-800 overflow-hidden shadow-2xl h-[520px] relative z-10">
        <div ref={mapContainerRef} className="w-full h-full bg-slate-950" />
      </div>
    </div>
  );
};
