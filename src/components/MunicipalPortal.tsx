import React, { useState } from 'react';
import { 
  Building2, AlertCircle, CheckCircle2, Clock, Play, Trees, HelpCircle, 
  ShieldAlert, RefreshCw, Sparkles, School, Trophy, ArrowRight, BarChart2
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { MunicipalAlert } from '../types';
import { INITIAL_MUNICIPAL_ALERTS } from '../utils/mockData';

export default function MunicipalPortal() {
  const [alerts, setAlerts] = useState<MunicipalAlert[]>(INITIAL_MUNICIPAL_ALERTS);
  
  // Green Infrastructure Planner state
  const [simAction, setSimAction] = useState('Plant Mature Platanus Trees (Green Canopy)');
  const [currentMapAqi, setCurrentMapAqi] = useState(135);
  const [simResult, setSimResult] = useState<any>(null);
  const [loadingSim, setLoadingSim] = useState(false);

  // Active School parameters
  const [schoolAqi, setSchoolAqi] = useState(48);

  const handleResolveAlert = (id: string) => {
    setAlerts(prev => prev.map(al => {
      if (al.id === id) {
        const afterVal = Math.round(al.aqi * 0.35); // 65% reduction!
        return {
          ...al,
          status: 'completed',
          responseTime: '14 mins',
          afterAqi: afterVal,
          effectiveness: 65
        };
      }
      return al;
    }));
  };

  const runInfrastructureSimulation = async () => {
    setLoadingSim(true);
    try {
      const response = await fetch('/api/simulate-green-infra', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: simAction,
          currentAqi: currentMapAqi
        })
      });
      const data = await response.json();
      setSimResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSim(false);
    }
  };

  const getSchoolCategory = (aqi: number) => {
    if (aqi <= 50) return { bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', label: 'GREEN LEVEL', text: 'All outdoor athletic matches, garden plays, and recesses are fully allowed.' };
    if (aqi <= 100) return { bg: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400', label: 'YELLOW LEVEL', text: 'Limit high-intensity outdoor cardio. Recommend indoor physical classes for asthma-prone classes.' };
    return { bg: 'bg-red-500/10 border-red-500/20 text-red-400', label: 'RED LEVEL', text: 'STRICT indoor recess recommended. Close ventilation ducts on street sides; activate air purifiers.' };
  };

  const schoolDetails = getSchoolCategory(schoolAqi);

  // Stats
  const activeAlertsCount = alerts.filter(a => a.status === 'active').length;
  const pendingAlertsCount = alerts.filter(a => a.status === 'pending').length;
  const completedAlertsCount = alerts.filter(a => a.status === 'completed').length;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* HEADER STATUS */}
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-400/10 rounded-xl border border-emerald-500/15 flex items-center justify-center text-emerald-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 font-display">Municipal Decision Support Dashboard</h3>
            <p className="text-xs text-slate-400">Enabling smart-cities to deploy immediate air cleaning grids.</p>
          </div>
        </div>

        {/* Counts summary */}
        <div className="flex gap-4">
          <div className="text-center bg-slate-950/60 px-3.5 py-2 border border-white/[0.04] rounded-xl min-w-[70px]">
            <span className="text-[9px] font-mono text-slate-500 block font-bold">PENDING</span>
            <span className="text-xs font-black text-amber-400">{pendingAlertsCount}</span>
          </div>
          <div className="text-center bg-slate-950/60 px-3.5 py-2 border border-white/[0.04] rounded-xl min-w-[70px]">
            <span className="text-[9px] font-mono text-slate-500 block font-bold">ACTIVE</span>
            <span className="text-xs font-black text-red-400">{activeAlertsCount}</span>
          </div>
          <div className="text-center bg-slate-950/60 px-3.5 py-2 border border-white/[0.04] rounded-xl min-w-[70px]">
            <span className="text-[9px] font-mono text-slate-500 block font-bold">RESOLVED</span>
            <span className="text-xs font-black text-emerald-400">{completedAlertsCount}</span>
          </div>
        </div>
      </div>

      {/* DYNAMIC ALERT LOGS MATRIX */}
      <div className="bento-card p-6">
        <div className="border-b border-white/[0.04] pb-3.5 mb-4 flex items-center justify-between">
          <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-red-400 animate-pulse" /> Automatic Municipal Alert Log
          </span>
          <span className="text-[10px] text-slate-500 font-mono font-bold">LIVE GPS FEED</span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          Alerts are automatically compiled when localized ESP32 clusters record consecutive air safety threshold violations exceeding safety boundaries.
        </p>

        {/* ALERTS TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead>
              <tr className="border-b border-white/[0.04] text-slate-500 font-mono text-[10px] uppercase">
                <th className="py-3 px-2">LOCATION / GPS</th>
                <th className="py-3 px-2">VIOLATION VALUE</th>
                <th className="py-3 px-2">PROBABLE SOURCE</th>
                <th className="py-3 px-2">SUGGESTED RESOLUTION</th>
                <th className="py-3 px-2 text-center">ACTION STATUS</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map(al => (
                <tr key={al.id} className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-all">
                  <td className="py-3.5 px-2 font-medium text-slate-100 max-w-[180px] truncate">
                    <div>
                      <p className="font-bold font-display">{al.location}</p>
                      <p className="text-[9px] font-mono text-slate-500 mt-0.5">ID: {al.id} | GPS: {al.gps.lat.toFixed(3)}, {al.gps.lng.toFixed(3)}</p>
                    </div>
                  </td>
                  <td className="py-3.5 px-2">
                    <span className={`font-mono font-black ${
                      al.aqi < 100 ? 'text-amber-400' : 'text-red-400'
                    }`}>{al.aqi} AQI</span>
                  </td>
                  <td className="py-3.5 px-2 max-w-[150px] truncate">
                    <p className="font-semibold text-slate-300">{al.source}</p>
                    <p className="text-[9px] font-mono text-emerald-450 mt-0.5">Confidence: {al.confidence}%</p>
                  </td>
                  <td className="py-3.5 px-2 text-slate-400 leading-relaxed">
                    {al.suggestedAction}
                  </td>
                  <td className="py-3.5 px-2 text-center">
                    {al.status === 'completed' ? (
                      <div className="inline-flex flex-col items-center">
                        <span className="bg-emerald-500/10 text-emerald-400 font-bold font-mono px-2 py-0.5 rounded border border-emerald-500/20 text-[9px] uppercase">
                          RESOLVED
                        </span>
                        <span className="text-[8px] text-slate-500 font-mono mt-1">RESP: {al.responseTime}</span>
                      </div>
                    ) : al.status === 'active' ? (
                      <button
                        onClick={() => handleResolveAlert(al.id)}
                        className="bg-red-500/10 hover:bg-red-500/25 text-red-300 border border-red-500/20 font-mono font-bold text-[9px] px-2.5 py-1 rounded transition-all cursor-pointer"
                      >
                        RESOLVE CORRIDOR
                      </button>
                    ) : (
                      <button
                        onClick={() => handleResolveAlert(al.id)}
                        className="bg-amber-500/10 hover:bg-amber-500/25 text-amber-300 border border-amber-500/20 font-mono font-bold text-[9px] px-2.5 py-1 rounded transition-all cursor-pointer"
                      >
                        DISPATCH TRUCK
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* GREEN PLANNER & IMPACT VERIFICATION SIDE-BY-SIDE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* GREEN PLANNER */}
        <div className="lg:col-span-7 bento-card bento-card-emerald p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Trees className="w-4.5 h-4.5" /> AI Green Infrastructure Planner
              </span>
              <span className="text-[10px] text-emerald-450 font-mono font-bold uppercase bg-emerald-400/10 px-2 py-0.5 rounded">SIMULATOR</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Simulate localized botanical or water-mist interventions to evaluate absolute particulate decay and microclimate flushing rates.
            </p>

            {/* Sim options */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-mono text-slate-500 uppercase block mb-1.5">INTERVENTION TYPE</label>
                  <select
                    value={simAction}
                    onChange={(e) => setSimAction(e.target.value)}
                    className="w-full bg-slate-950 border border-white/[0.04] rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option>Plant Mature Platanus Trees (Green Canopy)</option>
                    <option>Install Vertical Green Ivy Bio-Walls</option>
                    <option>Deploy Mobile Water Spraying Mist Aerosols</option>
                    <option>Deploy Heavy Municipal Dust-sweeping Teams</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-500 uppercase block mb-1.5">CURRENT SECTOR AQI</label>
                  <input
                    type="number"
                    value={currentMapAqi}
                    onChange={(e) => setCurrentMapAqi(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-white/[0.04] rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <button
                onClick={runInfrastructureSimulation}
                disabled={loadingSim}
                className="w-full bg-emerald-400 hover:bg-emerald-350 disabled:opacity-50 text-slate-950 font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loadingSim ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Calculating particle dispersion coefficients...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Simulate Environmental Action
                  </>
                )}
              </button>
            </div>
          </div>

          {/* SIMULATION RESULTS PLOT */}
          {simResult && (
            <div className="mt-5 bg-slate-950/40 p-4 border border-white/[0.04] rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-mono text-slate-500 uppercase">PREDICTED REDUCTION EFFECT</p>
                  <p className="text-xl font-black text-emerald-400 mt-0.5">
                    -{simResult.estimatedAqiReduction} AQI points ({simResult.effectivenessRating})
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono text-slate-500 uppercase">AFTER INTERVENTION</p>
                  <p className="text-xl font-black text-slate-100 mt-0.5 font-mono">
                    {simResult.afterSimulationAqi} AQI
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed italic border-t border-white/[0.04] pt-3">
                "{simResult.explanation}"
              </p>
            </div>
          )}

          <div className="text-[9px] font-mono text-slate-500 text-center mt-3 uppercase">
            Botanical predictions based on San Francisco street-canopy standards.
          </div>
        </div>

        {/* SMART SCHOOL INTERACTIVE MONITOR & IMPACT RESOLUTIONS */}
        <div className="lg:col-span-5 space-y-4">
          {/* IMPACT RESOLUTIONS COMPARED GRAPH */}
          <div className="bento-card bento-card-indigo p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
                <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <BarChart2 className="w-4.5 h-4.5" /> AI Impact Verification
                </span>
                <span className="text-[10px] text-slate-500 font-mono font-bold">BEFORE vs AFTER</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Compares the ambient AQI reading before and after the most recent municipal street spray or dust sweeping intervention.
              </p>
            </div>

            {/* Custom chart */}
            <div className="h-44 w-full font-mono text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alerts.filter(a => a.status === 'completed')} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.02)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="id" stroke="#475569" tickLine={false} />
                  <YAxis stroke="#475569" tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Legend verticalAlign="top" height={28} />
                  <Bar dataKey="beforeAqi" fill="#ef4444" name="Before AQI" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="afterAqi" fill="#10b981" name="After Intervention" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/[0.04] text-[10px] text-slate-450 leading-relaxed text-center mt-3">
              Resolving active road alerts results in an average particle decay rate of <strong>64%</strong> within 30 minutes of deployment.
            </div>
          </div>

          {/* SMART SCHOOL COMPONENT */}
          <div className="bento-card bento-card-cyan p-6 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-3">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <School className="w-4.5 h-4.5" /> Smart School Dashboard
              </span>
              <span className="text-[10px] font-mono text-slate-500 font-bold">SF REGULATION</span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <span className="text-[9px] font-mono text-slate-550 uppercase block font-bold">DAILY SCHOOL AQI INDEX</span>
                <input
                  type="range"
                  min="10"
                  max="150"
                  value={schoolAqi}
                  onChange={(e) => setSchoolAqi(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 mt-2"
                />
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-black text-white font-mono">{schoolAqi} AQI</p>
              </div>
            </div>

            <div className={`p-3.5 border rounded-2xl mt-4 space-y-1.5 ${schoolDetails.bg}`}>
              <p className="text-xs font-black font-mono tracking-widest">{schoolDetails.label}</p>
              <p className="text-[11px] leading-relaxed font-medium">{schoolDetails.text}</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
