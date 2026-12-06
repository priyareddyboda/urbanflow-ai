// Pre-configured high-fidelity traffic camera presets for demonstration
// Rendered as clean SVGs encoded as Data URLs

const createTrafficSvg = (
  roadName: string,
  trafficTier: 'low' | 'medium' | 'high',
  carCount: number,
  approachLabel: string
) => {
  const isHigh = trafficTier === 'high';
  const isMed = trafficTier === 'medium';
  
  // Generate cars
  let carsSvg = '';
  const carColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#ffffff', '#64748b', '#8b5cf6', '#ec4899', '#06b6d4'];
  
  for (let i = 0; i < carCount; i++) {
    const lane = i % 3;
    const laneX = 140 + lane * 42;
    const yPos = 80 + Math.floor(i / 3) * 38;
    const color = carColors[i % carColors.length];
    const isBus = i % 5 === 0 && (isHigh || isMed);
    const h = isBus ? 40 : 26;
    const w = 24;
    
    carsSvg += `
      <g transform="translate(${laneX}, ${yPos})">
        <!-- Vehicle Body -->
        <rect x="0" y="0" width="${w}" height="${h}" rx="4" fill="${color}" stroke="#0f172a" stroke-width="1.5" />
        <!-- Windshield -->
        <rect x="3" y="4" width="${w - 6}" height="7" rx="1.5" fill="#1e293b" opacity="0.85" />
        <!-- Headlights -->
        <circle cx="4" cy="${h - 3}" r="2" fill="#fef08a" />
        <circle cx="${w - 4}" cy="${h - 3}" r="2" fill="#fef08a" />
      </g>
    `;
  }

  const badgeColor = isHigh ? '#f43f5e' : isMed ? '#fbbf24' : '#34d399';
  const badgeText = isHigh ? 'HEAVY TRAFFIC' : isMed ? 'MODERATE FLOW' : 'LOW TRAFFIC';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" width="400" height="280">
    <defs>
      <linearGradient id="roadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1e293b" />
        <stop offset="100%" stop-color="#0f172a" />
      </linearGradient>
      <linearGradient id="grassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#064e3b" />
        <stop offset="100%" stop-color="#022c22" />
      </linearGradient>
    </defs>
    
    <!-- Sidewalk / Grass Sides -->
    <rect x="0" y="0" width="115" height="280" fill="url(#grassGrad)" />
    <rect x="285" y="0" width="115" height="280" fill="url(#grassGrad)" />
    
    <!-- Pavement Kerb -->
    <rect x="115" y="0" width="10" height="280" fill="#475569" />
    <rect x="275" y="0" width="10" height="280" fill="#475569" />
    
    <!-- Asphalt Road Surface -->
    <rect x="125" y="0" width="150" height="280" fill="url(#roadGrad)" />
    
    <!-- Lane Markings (Dashed White Lines) -->
    <line x1="175" y1="0" x2="175" y2="280" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="14 12" opacity="0.75" />
    <line x1="225" y1="0" x2="225" y2="280" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="14 12" opacity="0.75" />
    
    <!-- Stop Line at Intersection -->
    <rect x="125" y="250" width="150" height="5" fill="#f8fafc" opacity="0.9" />
    
    <!-- Vehicles -->
    ${carsSvg}
    
    <!-- Camera Overlay HUD -->
    <rect x="10" y="10" width="380" height="34" rx="6" fill="#020617" fill-opacity="0.85" stroke="#334155" stroke-width="1" />
    <circle cx="24" cy="27" r="4" fill="#ef4444">
      <animate attributeName="opacity" values="1;0.2;1" dur="1.5s" repeatCount="indefinite" />
    </circle>
    <text x="35" y="31" fill="#f8fafc" font-size="11" font-family="monospace" font-weight="bold">CAM-0${approachLabel.charAt(0)}: ${approachLabel.toUpperCase()} ROAD</text>
    <rect x="280" y="16" width="100" height="22" rx="4" fill="${badgeColor}" fill-opacity="0.2" stroke="${badgeColor}" stroke-width="1" />
    <text x="330" y="31" fill="${badgeColor}" font-size="10" font-family="sans-serif" font-weight="bold" text-anchor="middle">${badgeText}</text>
    
    <!-- Timestamp watermark -->
    <text x="385" y="270" fill="#94a3b8" font-size="10" font-family="monospace" text-anchor="end">LIVE FEED • 1080P HD</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export interface SampleRoadImagePreset {
  id: string;
  name: string;
  description: string;
  north: string;
  south: string;
  east: string;
  west: string;
}

export const SAMPLE_PRESETS: SampleRoadImagePreset[] = [
  {
    id: 'preset-hitec-rush',
    name: 'Cyber Towers Junction (Evening Rush)',
    description: 'Heavy Northbound IT traffic, moderate Eastbound traffic, light South & West roads.',
    north: createTrafficSvg('HITEC City Main Arterial', 'high', 14, 'North Road'),
    south: createTrafficSvg('Madhapur Road', 'low', 3, 'South Road'),
    east: createTrafficSvg('Kondapur X Roads', 'medium', 8, 'East Road'),
    west: createTrafficSvg('Inorbit Mall Road', 'low', 2, 'West Road'),
  },
  {
    id: 'preset-gachibowli-peak',
    name: 'Gachibowli Junction (Morning Inbound)',
    description: 'Severe Eastbound flow, medium Northbound flow, low South and West.',
    north: createTrafficSvg('Financial District Rd', 'medium', 7, 'North Road'),
    south: createTrafficSvg('ORR Service Rd', 'low', 2, 'South Road'),
    east: createTrafficSvg('Gachibowli Flyover Leg', 'high', 15, 'East Road'),
    west: createTrafficSvg('Mehdipatnam Arterial', 'low', 3, 'West Road'),
  },
  {
    id: 'preset-balanced-midday',
    name: 'Jubilee Hills Checkpost (Balanced Midday)',
    description: 'Evenly distributed moderate traffic across all four directions.',
    north: createTrafficSvg('Road No. 36', 'medium', 7, 'North Road'),
    south: createTrafficSvg('Road No. 10', 'medium', 6, 'South Road'),
    east: createTrafficSvg('Banjara Hills Rd', 'medium', 8, 'East Road'),
    west: createTrafficSvg('Madhapur Approach', 'low', 4, 'West Road'),
  },
];

export const DEFAULT_INITIAL_IMAGES = {
  north: SAMPLE_PRESETS[0].north,
  south: SAMPLE_PRESETS[0].south,
  east: SAMPLE_PRESETS[0].east,
  west: SAMPLE_PRESETS[0].west,
};
