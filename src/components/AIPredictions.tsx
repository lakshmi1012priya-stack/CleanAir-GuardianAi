import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend
} from 'recharts';
import { 
  TrendingUp, HelpCircle, AlertCircle, RefreshCw, BarChart2, Award, 
  Clock, Zap, Compass, Shield
} from 'lucide-react';

interface AIPredictionsProps {
  currentAqi: number;
  temperature: number;
  windSpeed: number;
}

export default function AIPredictions({
  currentAqi,
  temperature,
  windSpeed
}: AIPredictionsProps) {
  const [loading, setLoading] = useState(false);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [fingerprint, setFingerprint] = useState<any>(null);
  const [trafficLoad, setTrafficLoad] = useState(65); // percentage slider

  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/predict-pollution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aqi: currentAqi,
          temp: temperature,
          windSpeed: windSpeed,
          trafficLoad: trafficLoad
        })
      });
      const data = await response.json();
      
      if (data.predictions) {
        setForecastData(data.predictions);
      }
      if (data.fingerprint) {
        setFingerprint(data.fingerprint);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [currentAqi, trafficLoad]);

  const fingerprintChartData = fingerprint ? [
    { name: 'Vehicular Exhaust', value: fingerprint.traffic, color: '#ef4444' },
    { name: 'Silica Construction', value: fingerprint.construction, color: '#f97316' },
    { name: 'Garbage Burning', value: fingerprint.garbageBurning, color: '#eab308' },
    { name: 'Industrial Smelters', value: fingerprint.industry, color: '#a855f7' }
  ] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* PREDICTION CONTROLS HEADER */}
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-400/10 rounded-xl border border-indigo-500/15 flex items-center justify-center text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 font-display">Predictive Climatology Dashboard</h3>
            <p className="text-xs text-slate-400 font-medium">Predicting future microclimate loads and tracing chemical fingers.</p>
          </div>
        </div>

        {/* Traffic Load simulator slider */}
        <div className="flex items-center gap-4 bg-slate-950/60 px-4 py-2 border border-white/[0.04] rounded-xl">
          <div className="text-left">
            <span className="text-[9px] font-mono text-slate-500 uppercase block">SIMULATED COMMUTE GRID</span>
            <span className="text-xs font-bold text-slate-200">{trafficLoad}% traffic load</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={trafficLoad}
            onChange={(e) => setTrafficLoad(Number(e.target.value))}
            className="w-24 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
          />
          <button
            onClick={fetchPredictions}
            disabled={loading}
            className="text-slate-450 hover:text-white transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* CORE GRAPHICS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* HYPERLOCAL FORECAST GRAPH */}
        <div className="lg:col-span-7 bento-card bento-card-indigo p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> 24-Hour Hyperlocal Forecast
              </span>
              <span className="text-[10px] text-slate-500 font-mono">AQI INDEX OVER TIME</span>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              AI combines localized sensor data, prevailing wind patterns, temperature shifts, and traffic factors to compute projected particulate densities.
            </p>
          </div>

          {loading ? (
            <div className="h-56 flex flex-col items-center justify-center gap-4">
              <div className="w-10 h-10 border-4 border-indigo-400/25 border-t-indigo-400 rounded-full animate-spin"></div>
              <p className="text-xs text-slate-550 font-mono">Computing neural dispersion curves...</p>
            </div>
          ) : forecastData.length > 0 ? (
            <div className="h-60 w-full font-mono text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="aqiForecastGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.02)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tickLine={false} />
                  <YAxis stroke="#475569" tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px' }}
                    labelStyle={{ color: '#94a3b8', fontFamily: 'monospace' }}
                    itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="aqi"
                    stroke="#6366f1"
                    strokeWidth="3"
                    fillOpacity={1}
                    fill="url(#aqiForecastGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500 font-mono">
              Trigger calculation to evaluate forecast matrices.
            </div>
          )}

          <div className="border border-indigo-500/10 bg-indigo-500/5 p-3.5 rounded-xl flex items-center gap-3 mt-4">
            <Compass className="w-5 h-5 text-indigo-400 shrink-0 animate-spin-slow" />
            <p className="text-[11px] text-slate-300">
              <strong>Recommendation:</strong> Based on forecast curves, particulate indices drop tomorrow morning. Organize high-intensity cardio activities around **06:30 AM**.
            </p>
          </div>
        </div>

        {/* AI POLLUTION FINGERPRINTING */}
        <div className="lg:col-span-5 bento-card bento-card-cyan p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-emerald-450 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4" /> AI Pollution Fingerprinting
              </span>
              {fingerprint && (
                <span className="text-[9px] font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-450 border border-emerald-500/15 rounded-full font-bold flex items-center gap-1">
                  <Award className="w-3 h-3" /> {fingerprint.confidenceScore}% CONFIDENCE
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              AI estimates local emission fingerprints by comparing sensor volatile readings with local traffic and prevailing winds.
            </p>
          </div>

          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-emerald-400/25 border-t-emerald-400 rounded-full animate-spin"></div>
            </div>
          ) : fingerprint ? (
            <div className="space-y-4">
              {/* Contributor progress bars */}
              <div className="space-y-3">
                {fingerprintChartData.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-medium">{item.name}</span>
                      <span className="font-mono font-bold" style={{ color: item.color }}>{item.value}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/[0.02]">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ backgroundColor: item.color, width: `${item.value}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Explanatory notes */}
              <div className="bg-slate-950/40 p-4 border border-white/[0.04] rounded-xl">
                <p className="text-[9px] font-mono text-slate-500 uppercase flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> AI Source Analysis
                </p>
                <p className="text-[11px] text-slate-300 leading-relaxed mt-1">
                  {fingerprint.reasoning}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-slate-500 font-mono">
              Calculating fingerprint coefficients...
            </div>
          )}

          <div className="text-[9px] font-mono text-slate-500 text-center mt-3 uppercase">
            Estimates represent local chemical fingerprints on ambient air.
          </div>
        </div>

      </div>

    </div>
  );
}
