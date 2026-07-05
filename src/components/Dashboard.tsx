import React, { useState, useEffect } from 'react';
import { 
  Wind, Bluetooth, RefreshCw, Thermometer, Droplets, Compass, 
  MapPin, Brain, Calendar, Clock, Sparkles, Shield, AlertTriangle, 
  Zap, Heart, Eye, ArrowRight, Layers
} from 'lucide-react';
import { AirMetrics } from '../types';

interface DashboardProps {
  gpsLocation: { lat: number; lng: number; name: string };
  outdoorMetrics: AirMetrics;
  indoorMetrics: AirMetrics;
  isBluetoothConnected: boolean;
  setIsBluetoothConnected: (connected: boolean) => void;
  activeHealthProfileName: string;
}

export default function Dashboard({
  gpsLocation,
  outdoorMetrics,
  indoorMetrics,
  isBluetoothConnected,
  setIsBluetoothConnected,
  activeHealthProfileName
}: DashboardProps) {
  const [selectedZone, setSelectedZone] = useState<'outdoor' | 'indoor'>('outdoor');
  const [isConnecting, setIsConnecting] = useState(false);
  const [btBattery, setBtBattery] = useState(94);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [currentDate, setCurrentDate] = useState(new Date().toLocaleDateString());
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Tick clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
      setCurrentDate(new Date().toLocaleDateString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulate sensor battery decay slightly
  useEffect(() => {
    if (isBluetoothConnected) {
      const interval = setInterval(() => {
        setBtBattery(prev => Math.max(12, prev - 1));
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [isBluetoothConnected]);

  const handleBluetoothToggle = () => {
    if (isBluetoothConnected) {
      setIsBluetoothConnected(false);
    } else {
      setIsConnecting(true);
      setTimeout(() => {
        setIsBluetoothConnected(true);
        setIsConnecting(false);
        setBtBattery(98);
      }, 1500);
    }
  };

  const getAqiColor = (aqi: number) => {
    if (aqi <= 50) return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', circle: 'stroke-emerald-400', glow: 'shadow-emerald-500/10', label: 'Good' };
    if (aqi <= 100) return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', circle: 'stroke-yellow-400', glow: 'shadow-yellow-500/10', label: 'Moderate' };
    if (aqi <= 150) return { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20', circle: 'stroke-orange-400', glow: 'shadow-orange-500/10', label: 'Unhealthy for Sensitive' };
    if (aqi <= 200) return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', circle: 'stroke-red-400', glow: 'shadow-red-500/10', label: 'Poor / Unhealthy' };
    return { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', circle: 'stroke-purple-400', glow: 'shadow-purple-500/10', label: 'Very Poor' };
  };

  const currentMetrics = selectedZone === 'outdoor' ? outdoorMetrics : indoorMetrics;
  const aqiInfo = getAqiColor(currentMetrics.aqi);

  // Compute overall safety metrics (Air Health Score: 100 - (AQI * 0.5) roughly)
  const airHealthScore = Math.max(0, Math.min(100, Math.round(100 - currentMetrics.aqi * 0.5)));

  const fetchAiAnalysis = async () => {
    setLoadingAi(true);
    try {
      const response = await fetch('/api/analyze-pollution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aqi: currentMetrics.aqi,
          metrics: currentMetrics,
          healthProfile: activeHealthProfileName,
          isIndoor: selectedZone === 'indoor'
        })
      });
      const data = await response.json();
      setAiAnalysis(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    // Automatically trigger AI analysis on first load or when metric zone changes to provide immersive experience
    fetchAiAnalysis();
  }, [selectedZone, currentMetrics.aqi]);

  // Circle progress calculation
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (Math.min(150, currentMetrics.aqi) / 150) * circumference;

  return (
    <div className="space-y-6 animate-fade-in" id="dashboard-main-view">
      
      {/* STATUS HEADER BAR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Date Time */}
        <div className="bento-card bento-card-indigo p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-slate-900/60 rounded-xl border border-white/[0.04] flex items-center justify-center text-emerald-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">DATE & TIMING</p>
            <p className="text-sm font-bold text-slate-200 flex items-center gap-2 mt-0.5">
              <span>{currentDate}</span>
              <span className="text-emerald-400 font-mono">{currentTime}</span>
            </p>
          </div>
        </div>

        {/* GPS location */}
        <div className="bento-card bento-card-cyan p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-slate-900/60 rounded-xl border border-white/[0.04] flex items-center justify-center text-cyan-400">
            <MapPin className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">LOCAL GPS MICRO-STATION</p>
            <p className="text-sm font-bold text-slate-200 truncate mt-0.5">{gpsLocation.name}</p>
            <p className="text-[10px] font-mono text-slate-400 mt-0.5">
              LAT: {gpsLocation.lat.toFixed(4)} | LNG: {gpsLocation.lng.toFixed(4)}
            </p>
          </div>
        </div>

        {/* Bluetooth Hardware Panel */}
        <div className="bento-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center border border-white/[0.04] transition-all ${
              isBluetoothConnected ? 'bg-blue-500/15 text-blue-400' : 'bg-slate-900/60 text-slate-500'
            }`}>
              <Bluetooth className={`w-5 h-5 ${isConnecting ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <p className="text-[10px] font-mono text-slate-500 tracking-wider">ESP32 SENSOR HUB</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${isBluetoothConnected ? 'bg-green-400' : 'bg-yellow-500'}`}></span>
                <p className="text-xs font-bold text-slate-200">
                  {isBluetoothConnected ? `CONNECTED (${btBattery}%)` : isConnecting ? 'CONNECTING...' : 'SATELLITE FEED'}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={handleBluetoothToggle}
            className={`text-[10px] font-mono px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              isBluetoothConnected 
                ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20' 
                : 'bg-blue-500/10 text-blue-450 border-blue-500/20 hover:bg-blue-500/20'
            }`}
          >
            {isBluetoothConnected ? 'OFFLINE' : 'LINK ESP32'}
          </button>
        </div>
      </div>

      {/* INDOOR / OUTDOOR SELECTOR */}
      <div className="flex justify-between items-center bg-slate-900/20 p-1.5 border border-white/[0.04] rounded-2xl relative z-10">
        <button
          onClick={() => setSelectedZone('outdoor')}
          className={`flex-1 flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl text-xs font-bold font-display tracking-wide transition-all duration-300 cursor-pointer ${
            selectedZone === 'outdoor'
              ? 'bg-slate-900/90 border border-white/[0.08] text-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wind className="w-4 h-4" />
          Outdoor Microclimate Atmosphere
        </button>
        <button
          onClick={() => setSelectedZone('indoor')}
          className={`flex-1 flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl text-xs font-bold font-display tracking-wide transition-all duration-300 cursor-pointer ${
            selectedZone === 'indoor'
              ? 'bg-slate-900/90 border border-white/[0.08] text-emerald-400 shadow-md'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          Indoor Air Advisor (Home / Office)
        </button>
      </div>

      {/* CORE MEASUREMENTS BLOCK */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ANIMATED AQI GAUGE CARD */}
        <div className="lg:col-span-5 bento-card bento-card-indigo p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-4 left-4">
            <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase">REAL-TIME SPECTROMETER</span>
          </div>

          <div className="relative w-48 h-48 flex items-center justify-center mt-6">
            {/* SVG circular track */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r={radius}
                className="stroke-slate-900/60"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="96"
                cy="96"
                r={radius}
                className={`transition-all duration-1000 ease-out ${aqiInfo.circle}`}
                strokeWidth="11"
                strokeDasharray={circumference}
                strokeDashoffset={progressOffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            
            {/* Value Overlay */}
            <div className="absolute text-center">
              <span className="text-[9px] font-mono text-slate-500 tracking-wider">AIR QUALITY INDEX</span>
              <h2 className="text-5.5xl font-black font-display text-white leading-none tracking-tight mt-1">{currentMetrics.aqi}</h2>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full mt-2 inline-block ${aqiInfo.bg} ${aqiInfo.text} ${aqiInfo.border}`}>
                {aqiInfo.label}
              </span>
            </div>
          </div>

          {/* Dynamic Health Score / Risk Indicator */}
          <div className="w-full mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.04] pt-4 text-center">
            <div>
              <p className="text-[10px] font-mono text-slate-500 tracking-wider">AIR HEALTH SCORE</p>
              <p className="text-xl font-black text-emerald-400 mt-1">{airHealthScore}/100</p>
              <p className="text-[9px] text-slate-400 mt-0.5">Oxygen purity metric</p>
            </div>
            <div>
              <p className="text-[10px] font-mono text-slate-500 tracking-wider">PERSONAL MODE</p>
              <p className="text-xs font-bold text-slate-200 truncate mt-1">{activeHealthProfileName}</p>
              <p className="text-[9px] text-cyan-400 mt-0.5">Threshold guards active</p>
            </div>
          </div>
        </div>

        {/* 6 CHROMATOGRAPHIC SPECTROSCOPY CHIPS */}
        <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-4">
          {/* PM2.5 */}
          <div className="bento-card bento-card-indigo p-5 relative overflow-hidden group">
            <span className="absolute top-3 right-3 text-[9px] font-mono text-emerald-400 font-bold px-1.5 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/15">COARSE</span>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">PM2.5 DENSITY</p>
            <h4 className="text-2.5xl font-extrabold font-display text-slate-100 mt-3">{currentMetrics.pm2_5} <span className="text-xs font-medium text-slate-500 font-mono">µg/m³</span></h4>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-emerald-450 h-full rounded-full" style={{ width: `${Math.min(100, (currentMetrics.pm2_5 / 35) * 100)}%` }}></div>
            </div>
            <p className="text-[9px] text-slate-450 mt-2">Combustion residues & carbon soot</p>
          </div>

          {/* PM10 */}
          <div className="bento-card p-5 relative overflow-hidden group hover:border-yellow-500/25">
            <span className="absolute top-3 right-3 text-[9px] font-mono text-yellow-500 font-bold px-1.5 py-0.5 bg-yellow-500/10 rounded border border-yellow-500/15">DUST</span>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">PM10 PARTICLE</p>
            <h4 className="text-2.5xl font-extrabold font-display text-slate-100 mt-3">{currentMetrics.pm10} <span className="text-xs font-medium text-slate-500 font-mono">µg/m³</span></h4>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-yellow-400 h-full rounded-full" style={{ width: `${Math.min(100, (currentMetrics.pm10 / 150) * 100)}%` }}></div>
            </div>
            <p className="text-[9px] text-slate-450 mt-2">Construction silica & topsoil silt</p>
          </div>

          {/* PM1.0 */}
          <div className="bento-card bento-card-cyan p-5 relative overflow-hidden group">
            <span className="absolute top-3 right-3 text-[9px] font-mono text-cyan-400 font-bold px-1.5 py-0.5 bg-cyan-500/10 rounded border border-cyan-500/15">ULTRAFINE</span>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">PM1.0 PARTICLE</p>
            <h4 className="text-2.5xl font-extrabold font-display text-slate-100 mt-3">{currentMetrics.pm1_0} <span className="text-xs font-medium text-slate-500 font-mono">µg/m³</span></h4>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${Math.min(100, (currentMetrics.pm1_0 / 20) * 100)}%` }}></div>
            </div>
            <p className="text-[9px] text-slate-450 mt-2">Direct lung-barrier penetration</p>
          </div>

          {/* VOC */}
          <div className="bento-card bento-card-pink p-5 relative overflow-hidden group">
            <span className="absolute top-3 right-3 text-[9px] font-mono text-pink-400 font-bold px-1.5 py-0.5 bg-pink-500/10 rounded border border-pink-500/15">CHEMICAL</span>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">TOTAL VOCs</p>
            <h4 className="text-2.5xl font-extrabold font-display text-slate-100 mt-3">{currentMetrics.voc} <span className="text-xs font-medium text-slate-500 font-mono">ppm</span></h4>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-pink-400 h-full rounded-full" style={{ width: `${Math.min(100, (currentMetrics.voc / 2.0) * 100)}%` }}></div>
            </div>
            <p className="text-[9px] text-slate-450 mt-2">Adhesives, paints & chemical gas</p>
          </div>

          {/* CO */}
          <div className="bento-card p-5 relative overflow-hidden group hover:border-red-500/25">
            <span className="absolute top-3 right-3 text-[9px] font-mono text-red-400 font-bold px-1.5 py-0.5 bg-red-500/10 rounded border border-red-500/15">TOXIC</span>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">CARBON MONOXIDE</p>
            <h4 className="text-2.5xl font-extrabold font-display text-slate-100 mt-3">{currentMetrics.co} <span className="text-xs font-medium text-slate-500 font-mono">ppm</span></h4>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-red-400 h-full rounded-full" style={{ width: `${Math.min(100, (currentMetrics.co / 9.0) * 100)}%` }}></div>
            </div>
            <p className="text-[9px] text-slate-450 mt-2">Incomplete vehicle ignition fuel</p>
          </div>

          {/* NO2 */}
          <div className="bento-card p-5 relative overflow-hidden group hover:border-orange-500/25">
            <span className="absolute top-3 right-3 text-[9px] font-mono text-orange-400 font-bold px-1.5 py-0.5 bg-orange-500/10 rounded border border-orange-500/15">OZONE</span>
            <p className="text-[10px] font-mono text-slate-500 tracking-wider">NITROGEN DIOXIDE</p>
            <h4 className="text-2.5xl font-extrabold font-display text-slate-100 mt-3">{currentMetrics.no2} <span className="text-xs font-medium text-slate-500 font-mono">ppb</span></h4>
            <div className="w-full bg-slate-900 h-1 rounded-full mt-3 overflow-hidden">
              <div className="bg-orange-400 h-full rounded-full" style={{ width: `${Math.min(100, (currentMetrics.no2 / 100) * 100)}%` }}></div>
            </div>
            <p className="text-[9px] text-slate-450 mt-2">Diesel transport & traffic oxides</p>
          </div>
        </div>
      </div>

      {/* WEATHER COMPLEMENTARY CARD ROWS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Temp */}
        <div className="bento-card p-4.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 shrink-0">
            <Thermometer className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono text-slate-500 tracking-wider">TEMPERATURE</p>
            <p className="text-sm font-extrabold text-slate-200 mt-0.5">{currentMetrics.temperature}°C</p>
          </div>
        </div>

        {/* Humidity */}
        <div className="bento-card p-4.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono text-slate-500 tracking-wider">RELATIVE HUMIDITY</p>
            <p className="text-sm font-extrabold text-slate-200 mt-0.5">{currentMetrics.humidity}%</p>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="bento-card p-4.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
            <Wind className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono text-slate-500 tracking-wider">WIND DISPERSAL</p>
            <p className="text-sm font-extrabold text-slate-200 mt-0.5">{currentMetrics.windSpeed} km/h</p>
          </div>
        </div>

        {/* Wind Direction */}
        <div className="bento-card p-4.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[9px] font-mono text-slate-500 tracking-wider">WIND ORIENTATION</p>
            <p className="text-sm font-extrabold text-slate-200 mt-0.5">{currentMetrics.windDirection}</p>
          </div>
        </div>
      </div>

      {/* FEATURE 5: AI POLLUTION EXPLANATION PORTAL */}
      <div className="bento-card bento-card-indigo p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.04] pb-4.5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-slate-900/60 rounded-xl border border-white/[0.04] flex items-center justify-center text-emerald-400">
              <Brain className="w-5.5 h-5.5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
                AI Spectrometry Analysis
                <span className="text-[9px] font-mono px-2 py-0.5 bg-gradient-to-r from-emerald-450 to-cyan-400 rounded text-slate-950 font-bold">GEMINI POWERED</span>
              </h3>
              <p className="text-xs text-slate-400">Advanced microclimatic analysis and chemical safety synthesis.</p>
            </div>
          </div>
          <button
            onClick={fetchAiAnalysis}
            disabled={loadingAi}
            className="bg-emerald-400 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl hover:opacity-90 flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
          >
            {loadingAi ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Synthesizing context...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Trigger Live Recalculation
              </>
            )}
          </button>
        </div>

        {/* AI response content */}
        {loadingAi ? (
          <div className="py-12 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-12 h-12 border-4 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-400 animate-pulse font-mono text-xs">Gemini 3.5-flash querying live geospatial nodes and particulate logs...</p>
          </div>
        ) : aiAnalysis ? (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6">
            
            <div className="md:col-span-7 space-y-4">
              <div>
                <p className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">ATMOSPHERIC MEANING</p>
                <p className="text-sm text-slate-300 leading-relaxed mt-1">{aiAnalysis.explanation}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950/40 p-4 rounded-xl border border-white/[0.04]">
                  <p className="text-[10px] font-mono text-slate-550 tracking-wider uppercase">CONTRIBUTING LOCAL FACTORS</p>
                  <p className="text-xs text-slate-350 font-medium mt-1">{aiAnalysis.whyIncreased}</p>
                </div>
                <div className="bg-slate-950/40 p-4 rounded-xl border border-white/[0.04]">
                  <p className="text-[10px] font-mono text-cyan-400 tracking-wider uppercase font-bold">EXPECTED DURATION</p>
                  <p className="text-xs text-slate-300 font-bold mt-1">~ {aiAnalysis.duration}</p>
                </div>
              </div>

              <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-4.5 h-4.5 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider">TARGET RISK GROUPS ({activeHealthProfileName})</p>
                  <p className="text-xs text-slate-300 mt-1">{aiAnalysis.targetRiskGroups}</p>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 space-y-4 bg-slate-950/40 p-5 rounded-xl border border-white/[0.04]">
              <h4 className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-2">
                <Shield className="w-4 h-4" /> Recommended Safety Protocols
              </h4>
              <ul className="space-y-3 mt-3">
                {aiAnalysis.precautions?.map((p: string, i: number) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-350 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-550/15 flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0">{i+1}</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-white/[0.04] pt-3.5">
                <p className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">24HR PREDICTION OUTLOOK</p>
                <p className="text-xs text-slate-200 mt-1 italic">"{aiAnalysis.predictionSummary}"</p>
              </div>
            </div>

          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-500 font-mono">
            No analysis calculated. Click the trigger button above to analyze this microclimate space.
          </div>
        )}
      </div>

    </div>
  );
}
