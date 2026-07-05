import React, { useState, useEffect } from 'react';
import { 
  Compass, Map, Navigation, Maximize2, Crosshair, AlertTriangle, 
  Trees, Flame, ShieldAlert, Hammer, Truck, Info, CheckCircle2, Route
} from 'lucide-react';
import { RouteDetail, LocationGPS } from '../types';
import { SAMPLE_ROUTES, MAP_HOTSPOTS } from '../utils/mockData';

interface MapSectionProps {
  currentGps: LocationGPS;
  setCurrentGps: (gps: LocationGPS) => void;
  gpsName: string;
  setGpsName: (name: string) => void;
  onLocationAqiChange: (newAqi: number) => void;
  selectedRouteId: string;
  setSelectedRouteId: (id: string) => void;
}

export default function MapSection({
  currentGps,
  setCurrentGps,
  gpsName,
  setGpsName,
  onLocationAqiChange,
  selectedRouteId,
  setSelectedRouteId
}: MapSectionProps) {
  // Map zoom level
  const [zoomLevel, setZoomLevel] = useState(14);
  const [mapLayer, setMapLayer] = useState<'standard' | 'heatmap' | 'satellite'>('heatmap');
  
  // Animation states for moving along route
  const [isMoving, setIsMoving] = useState(false);
  const [moveProgress, setMoveProgress] = useState(0); // 0 to 1
  const [animatedPathCoords, setAnimatedPathCoords] = useState<[number, number][]>([]);
  const [currentMapAqi, setCurrentMapAqi] = useState(42);

  // Emergency simulation
  const [activeEmergency, setActiveEmergency] = useState<{
    id: string;
    type: 'Gas Leak' | 'Industrial Plume' | 'Trash Burning' | 'Dust Storm';
    location: string;
    description: string;
    aqiImpact: number;
    severity: 'High' | 'Severe' | 'Critical';
  } | null>({
    id: 'EMER-409',
    type: 'Industrial Plume',
    location: 'West Industrial Depot Gate 4',
    description: 'Chlorine flue bypass valve failure. Heavy dense yellow particulate cloud dispersing south-east.',
    aqiImpact: 210,
    severity: 'Severe'
  });

  const selectedRoute = SAMPLE_ROUTES.find(r => r.id === selectedRouteId) || SAMPLE_ROUTES[2];

  // Map coordinate bounds
  // We represent the 600x450 pixel SVG as a virtual coordinate grid in San Francisco
  // top-left: 37.7950, -122.4450; bottom-right: 37.7500, -122.3900
  const pixelToGps = (x: number, y: number): LocationGPS => {
    const latSpan = 37.7950 - 37.7500;
    const lngSpan = -122.3900 - (-122.4450);
    const lat = 37.7950 - (y / 450) * latSpan;
    const lng = -122.4450 + (x / 600) * lngSpan;
    return { lat, lng };
  };

  const gpsToPixel = (gps: LocationGPS) => {
    const latSpan = 37.7950 - 37.7500;
    const lngSpan = -122.3900 - (-122.4450);
    const x = ((gps.lng - (-122.4450)) / lngSpan) * 600;
    const y = ((37.7950 - gps.lat) / latSpan) * 450;
    return { x, y };
  };

  const userPixel = gpsToPixel(currentGps);

  // Click on map to change GPS instantly
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isMoving) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 600;
    const y = ((e.clientY - rect.top) / rect.height) * 450;

    const gps = pixelToGps(x, y);
    setCurrentGps(gps);

    // Identify name based on closest zone
    let name = "Urban Sector Crossing";
    let baseAqi = 42;

    // Check distance to hotspots
    MAP_HOTSPOTS.forEach(h => {
      const hPix = gpsToPixel({ lat: h.lat, lng: h.lng });
      const dist = Math.sqrt(Math.pow(x - hPix.x, 2) + Math.pow(y - hPix.y, 2));
      if (dist < h.radius) {
        name = `${h.name} (${h.type})`;
        baseAqi = h.aqi;
      }
    });

    setGpsName(name);
    setCurrentMapAqi(baseAqi);
    onLocationAqiChange(baseAqi);
  };

  // Animate moving on a route
  const startRouteSimulation = () => {
    if (isMoving) return;
    setIsMoving(true);
    setMoveProgress(0);
    setAnimatedPathCoords([]);

    const points = selectedRoute.points;
    setAnimatedPathCoords(points);
  };

  useEffect(() => {
    if (!isMoving || animatedPathCoords.length === 0) return;

    let progress = 0;
    const interval = setInterval(() => {
      progress += 0.05;
      if (progress >= 1.05) {
        clearInterval(interval);
        setIsMoving(false);
        setMoveProgress(1);
        
        // Land at final coordinates
        const finalPt = animatedPathCoords[animatedPathCoords.length - 1];
        const finalGps = pixelToGps(finalPt[0], finalPt[1]);
        setCurrentGps(finalGps);
        setGpsName(`Arrived at ${selectedRoute.name} Destination`);
        onLocationAqiChange(selectedRoute.avgAqi);
      } else {
        setMoveProgress(progress);
        
        // Find segment
        const numPoints = animatedPathCoords.length;
        const segmentFloat = progress * (numPoints - 1);
        const segmentIndex = Math.floor(segmentFloat);
        const ratio = segmentFloat - segmentIndex;

        const p1 = animatedPathCoords[Math.min(segmentIndex, numPoints - 1)];
        const p2 = animatedPathCoords[Math.min(segmentIndex + 1, numPoints - 1)];

        if (p1 && p2) {
          const cx = p1[0] + (p2[0] - p1[0]) * ratio;
          const cy = p1[1] + (p2[1] - p1[1]) * ratio;
          const interpGps = pixelToGps(cx, cy);
          setCurrentGps(interpGps);
          
          // Dynamically blend AQI as user moves along the road path!
          const interpAqi = Math.round(selectedRoute.avgAqi + Math.sin(progress * Math.PI) * 20);
          onLocationAqiChange(interpAqi);
        }
      }
    }, 150);

    return () => clearInterval(interval);
  }, [isMoving, animatedPathCoords, selectedRouteId]);

  // Handle emergency triggers
  const triggerNewEmergency = (type: 'Gas Leak' | 'Industrial Plume' | 'Trash Burning' | 'Dust Storm') => {
    let name = "Southern Rail Corridor";
    let desc = "Open trash landfill debris combustion. Heavy VOC particles released.";
    let impact = 135;

    if (type === 'Gas Leak') {
      name = "Downtown Pipeline Terminal B";
      desc = "Simulated high CO gaseous leakage from old municipal lines. High emergency advisory active.";
      impact = 185;
    } else if (type === 'Dust Storm') {
      name = "Arid Fringe Sector";
      desc = "Strong thermal winds resuspending coarse sand particles. PM10 spikes instantly above 300.";
      impact = 240;
    }

    setActiveEmergency({
      id: `EMER-${Math.floor(Math.random()*900)+100}`,
      type,
      location: name,
      description: desc,
      aqiImpact: impact,
      severity: 'Critical'
    });

    onLocationAqiChange(impact);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      
      {/* EMERGENCY DETECTED DISPLAY HUD BANNER */}
      {activeEmergency && (
        <div className="bento-card bg-gradient-to-r from-red-950/30 via-red-900/10 to-slate-950/40 border-red-500/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse shadow-xl shadow-red-950/10">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 bg-red-500/15 text-red-400 border border-red-500/20 rounded-xl flex items-center justify-center animate-bounce shrink-0 mt-1">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-black tracking-widest px-2 py-0.5 bg-red-500 text-slate-950 rounded uppercase">
                  {activeEmergency.severity} EMERGENCY
                </span>
                <span className="text-[10px] font-mono text-red-300">ID: {activeEmergency.id}</span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1.5">
                {activeEmergency.type} Hazard Detected near {activeEmergency.location}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
                {activeEmergency.description} Current adjacent sensor nodes spike: <span className="text-red-400 font-bold font-mono">{activeEmergency.aqiImpact} AQI (Hazardous)</span>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                // Clear the emergency
                setActiveEmergency(null);
                onLocationAqiChange(42);
              }}
              className="text-[10px] font-mono text-slate-400 border border-white/[0.04] hover:text-white hover:bg-slate-800/40 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              RESOLVE ALERT
            </button>
            <button
              onClick={() => {
                // Instantly re-route to Cleanest
                setSelectedRouteId('cleanest');
                startRouteSimulation();
              }}
              className="text-[10px] font-mono bg-red-500/15 border border-red-500/30 hover:bg-red-500/25 text-red-300 px-3 py-1.5 rounded-lg transition-all font-bold cursor-pointer"
            >
              CLEAN RE-ROUTE
            </button>
          </div>
        </div>
      )}

      {/* MAP CONTROLS HEADER */}
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-400/10 rounded-xl border border-emerald-500/15 flex items-center justify-center text-emerald-400">
            <Map className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 font-display">Live Microclimate GIS Map</h3>
            <p className="text-xs text-slate-400">Click anywhere to change GPS coordinates. Move along routes to simulate exposure.</p>
          </div>
        </div>

        {/* Layer selection / Zoom */}
        <div className="flex items-center gap-2">
          {/* Layer buttons */}
          <div className="bg-slate-950/60 p-1 border border-white/[0.04] rounded-xl flex">
            {(['standard', 'heatmap', 'satellite'] as const).map(lay => (
              <button
                key={lay}
                onClick={() => setMapLayer(lay)}
                className={`text-[10px] font-mono px-3 py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                  mapLayer === lay ? 'bg-emerald-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lay}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1.5 border border-white/[0.04] rounded-xl">
            <button onClick={() => setZoomLevel(prev => Math.max(10, prev - 1))} className="text-xs text-slate-400 px-1 hover:text-white cursor-pointer">-</button>
            <span className="text-[10px] font-mono text-slate-400">z{zoomLevel}</span>
            <button onClick={() => setZoomLevel(prev => Math.min(18, prev + 1))} className="text-xs text-slate-400 px-1 hover:text-white cursor-pointer">+</button>
          </div>
        </div>
      </div>

      {/* INTERACTIVE MAP COMPONENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MAP STAGE CANVAS */}
        <div className="lg:col-span-8 bento-card p-0 overflow-hidden relative shadow-2xl h-[450px]">
          
          {/* Interactive SVG city vector */}
          <svg 
            className="w-full h-full cursor-crosshair select-none"
            viewBox="0 0 600 450"
            onClick={handleMapClick}
          >
            {/* Map Layer rendering */}
            {mapLayer === 'satellite' ? (
              // Simulated satellite dark grid texture
              <g opacity="0.3">
                <defs>
                  <pattern id="satellite-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#083344" strokeWidth="1" />
                    <circle cx="20" cy="20" r="1" fill="#0c4a6e" />
                  </pattern>
                </defs>
                <rect width="600" height="450" fill="url(#satellite-grid)" />
              </g>
            ) : (
              // Standard dark minimalist canvas with vector terrain
              <g>
                <rect width="600" height="450" fill="#020617" />
                {/* Lakeside Bay Water */}
                <path d="M -10,120 Q 80,180 180,110 T 350,140 Q 420,190 520,160 T 610,120 L 610,-10 L -10,-10 Z" fill="#0f172a" opacity="0.8" />
                <path d="M -10,120 Q 80,180 180,110 T 350,140 Q 420,190 520,160 T 610,120 L 610,-10 L -10,-10 Z" fill="none" stroke="#1e293b" strokeWidth="3" />
              </g>
            )}

            {/* Heatmap overlay (Colored gradients) if selected */}
            {mapLayer === 'heatmap' && (
              <g opacity="0.35">
                {/* Hotspot 1: High industrial pollution */}
                <radialGradient id="heat-industry" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#9333ea" stopOpacity="1" />
                  <stop offset="40%" stopColor="#ef4444" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>
                <circle cx="500" cy="180" r="160" fill="url(#heat-industry)" />

                {/* Hotspot 2: High Traffic commute */}
                <radialGradient id="heat-traffic" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
                  <stop offset="60%" stopColor="#f97316" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                </radialGradient>
                <circle cx="260" cy="300" r="120" fill="url(#heat-traffic)" />

                {/* Hotspot 3: Emergency Gas plume */}
                {activeEmergency && (
                  <radialGradient id="heat-emergency" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#dc2626" stopOpacity="1" />
                    <stop offset="50%" stopColor="#dc2626" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
                  </radialGradient>
                )}
                {activeEmergency && (
                  <circle cx="250" cy="340" r="110" fill="url(#heat-emergency)" />
                )}

                {/* Green Zone 1: Pure Fresh Forest */}
                <radialGradient id="heat-green-1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                  <stop offset="60%" stopColor="#059669" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0" />
                </radialGradient>
                <circle cx="100" cy="180" r="150" fill="url(#heat-green-1)" />
                <circle cx="380" cy="100" r="100" fill="url(#heat-green-1)" />
              </g>
            )}

            {/* URBAN SECTOR ROADS / GRID LINES */}
            <g opacity="0.25" stroke="#475569" strokeWidth="2" strokeLinecap="round" fill="none">
              {/* Outer grid boundaries */}
              <line x1="100" y1="0" x2="100" y2="450" />
              <line x1="300" y1="0" x2="300" y2="450" />
              <line x1="500" y1="0" x2="500" y2="450" strokeWidth="3" stroke="#64748b" /> {/* Main arterial line */}
              <line x1="0" y1="180" x2="600" y2="180" />
              <line x1="0" y1="320" x2="600" y2="320" strokeWidth="3" stroke="#64748b" /> {/* Main highway line */}
              
              {/* Secondary roads */}
              <path d="M 0,380 Q 250,300 500,380 T 600,300" strokeDasharray="5,5" />
              <path d="M 100,100 Q 220,150 400,80 T 600,150" />
            </g>

            {/* ALL ROUTE VECTORS OVERLAY */}
            {SAMPLE_ROUTES.map(route => {
              const isSel = route.id === selectedRouteId;
              const pointsStr = route.points.map(pt => `${pt[0]},${pt[1]}`).join(' ');
              return (
                <g key={route.id} opacity={isSel ? 1 : 0.45}>
                  <polyline
                    points={pointsStr}
                    fill="none"
                    stroke={route.color}
                    strokeWidth={isSel ? "6" : "3"}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-all duration-300"
                  />
                  {/* Glowing core line for selected route */}
                  {isSel && (
                    <polyline
                      points={pointsStr}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.8"
                    />
                  )}
                </g>
              );
            })}

            {/* ANCHORS / HOTSPOT MARKERS */}
            {MAP_HOTSPOTS.map(h => {
              const hPix = gpsToPixel({ lat: h.lat, lng: h.lng });
              const isClean = h.type === 'Green Zone';
              return (
                <g key={h.id} transform={`translate(${hPix.x}, ${hPix.y})`} className="select-none">
                  <circle r={isClean ? "8" : "10"} fill={isClean ? "#10b981" : "#ef4444"} opacity="0.2" className="animate-ping" />
                  <circle r={isClean ? "4" : "6"} fill={isClean ? "#059669" : "#dc2626"} stroke="#ffffff" strokeWidth="1.5" />
                </g>
              );
            })}

            {/* EMERGENCY DUST / SMOKE ACCIDENT FLAG */}
            {activeEmergency && (
              <g transform="translate(250, 340)">
                <circle r="22" fill="#ef4444" opacity="0.2" className="animate-pulse" />
                <path d="M 0 -12 L 10 6 L -10 6 Z" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
                <circle cx="0" cy="1" r="1.5" fill="#000" />
                <line x1="0" y1="-5" x2="0" y2="-1" stroke="#000" strokeWidth="1.5" />
              </g>
            )}

            {/* GREEN CANOPY ICON LABELS */}
            <g transform="translate(100, 180)" fill="#10b981" opacity="0.75">
              <rect x="-15" y="-15" width="30" height="30" rx="6" fill="#1e293b" stroke="#10b981" strokeWidth="1" />
              <text x="0" y="4" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#10b981" fontStyle="normal" fontFamily="sans-serif">🌳</text>
            </g>
            <g transform="translate(380, 100)" fill="#10b981" opacity="0.75">
              <rect x="-15" y="-15" width="30" height="30" rx="6" fill="#1e293b" stroke="#10b981" strokeWidth="1" />
              <text x="0" y="4" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#10b981" fontStyle="normal" fontFamily="sans-serif">🌳</text>
            </g>

            {/* INDUSTRIAL CHIMNEY ICON LABELS */}
            <g transform="translate(500, 180)" fill="#a855f7" opacity="0.75">
              <rect x="-15" y="-15" width="30" height="30" rx="6" fill="#1e293b" stroke="#a855f7" strokeWidth="1" />
              <text x="0" y="4" fontSize="10" fontWeight="bold" textAnchor="middle" fill="#a855f7" fontFamily="sans-serif">🏭</text>
            </g>

            {/* USER ANIMATED BLUE GPS LOCATION MARKER */}
            <g transform={`translate(${userPixel.x}, ${userPixel.y})`}>
              {/* Outer pulsing ring */}
              <circle r="18" fill="#3b82f6" opacity="0.3" className="animate-ping" />
              {/* Secondary ring */}
              <circle r="10" fill="#3b82f6" opacity="0.4" />
              {/* Core solid marker */}
              <circle r="6" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />
              {/* Custom micro direction arrow */}
              <path d="M 0 -12 L 4 -7 L -4 -7 Z" fill="#2563eb" stroke="#ffffff" strokeWidth="1" transform="rotate(45)" />
            </g>
          </svg>

          {/* SIMULATE DYNAMIC CONTROLS PANEL */}
          <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md border border-white/[0.04] p-3 rounded-2xl flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
              <p className="text-[10px] font-mono text-slate-300">
                ACTIVE GPS: <span className="text-white font-bold">{gpsName}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={startRouteSimulation}
                disabled={isMoving}
                className="bg-emerald-400 hover:bg-emerald-350 disabled:opacity-50 text-slate-950 text-[10px] font-mono font-black px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                {isMoving ? `TRAVELING (${Math.round(moveProgress*100)}%)` : 'SIMULATE COMMUTE'}
              </button>
            </div>
          </div>

          <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur border border-white/[0.04] p-2 rounded-xl">
            <p className="text-[9px] font-mono text-slate-400">MAP LEVEL: SF BAY AREA</p>
          </div>
        </div>

        {/* ROUTE COMPARATOR CARD SPLIT */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bento-card bento-card-cyan p-5">
            <h4 className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2 mb-3">
              <Route className="w-4 h-4" /> Smart Route Planner
            </h4>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              We evaluated multiple routes to your target destination based on active vehicular micro-particles.
            </p>

            {/* ROUTE CHIPS */}
            <div className="space-y-3">
              {SAMPLE_ROUTES.map(route => {
                const isSel = route.id === selectedRouteId;
                return (
                  <button
                    key={route.id}
                    onClick={() => {
                      if (!isMoving) setSelectedRouteId(route.id);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-300 flex items-start gap-3 relative overflow-hidden cursor-pointer ${
                      isSel 
                        ? 'bg-slate-900/90 border-white/[0.08] shadow-md ring-1 ring-emerald-500/10' 
                        : 'bg-slate-950/20 border-white/[0.02] hover:border-white/[0.06]'
                    }`}
                  >
                    {/* Color bar indicator */}
                    <div className="w-1.5 h-12 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: route.color }}></div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs font-bold text-slate-200 truncate font-display">{route.name}</span>
                        <span className="text-[10px] font-mono text-slate-450 shrink-0">{route.distance}</span>
                      </div>
                      
                      <p className="text-[10px] text-slate-450 truncate mt-0.5">{route.description}</p>
                      
                      {/* Pollution exposure calculation indicator */}
                      <div className="flex justify-between items-center mt-2 border-t border-white/[0.04] pt-1.5">
                        <span className="text-[9px] font-mono text-slate-500">EXPOSURE AQI</span>
                        <span className={`text-[10px] font-mono font-bold ${
                          route.avgAqi < 40 ? 'text-emerald-450' : route.avgAqi < 90 ? 'text-orange-450' : 'text-red-450'
                        }`}>
                          {route.avgAqi} AQI ({route.exposureScore < 30 ? 'Low' : route.exposureScore < 70 ? 'Mod' : 'Ext'})
                        </span>
                      </div>
                    </div>

                    {isSel && (
                      <div className="absolute top-0 right-0 bg-emerald-400/10 px-2 py-0.5 rounded-bl-lg border-l border-b border-emerald-500/20">
                        <span className="text-[8px] font-mono font-black text-emerald-400 uppercase">Active</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick alert selector */}
            <div className="mt-4.5 border-t border-white/[0.04] pt-4">
              <p className="text-[9px] font-mono text-slate-500 tracking-wider uppercase mb-2.5">SIMULATE HAZARD TRIPPERS</p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => triggerNewEmergency('Gas Leak')}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-350 text-[8px] font-mono p-2 border border-red-500/15 rounded-lg text-center transition-all cursor-pointer"
                >
                  ⚠️ GAS LEAK
                </button>
                <button
                  onClick={() => triggerNewEmergency('Trash Burning')}
                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-350 text-[8px] font-mono p-2 border border-amber-500/15 rounded-lg text-center transition-all cursor-pointer"
                >
                  🔥 TRASH BURN
                </button>
                <button
                  onClick={() => triggerNewEmergency('Dust Storm')}
                  className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-350 text-[8px] font-mono p-2 border border-cyan-500/15 rounded-lg text-center transition-all cursor-pointer"
                >
                  💨 DUST STORM
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
