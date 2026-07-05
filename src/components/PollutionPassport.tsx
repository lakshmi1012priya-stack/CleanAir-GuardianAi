import React, { useState } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { 
  Award, Heart, Calendar, ShieldCheck, Footprints, AlertTriangle, 
  MapPin, Clock, Eye, Info, CheckCircle, TrendingDown, RefreshCw
} from 'lucide-react';
import { EXPOSURE_HISTORY } from '../utils/mockData';

export default function PollutionPassport() {
  const [timeRange, setTimeRange] = useState<'weekly' | 'monthly'>('weekly');

  // Multipliers for monthly simulation
  const monthlyData = EXPOSURE_HISTORY.map((item, idx) => ({
    date: `Week ${idx + 1}`,
    dailyExposure: Math.round(item.dailyExposure * 0.9),
    weeklyExposure: Math.round(item.weeklyExposure * 0.95),
    cleanRouteUsage: Math.min(100, item.cleanRouteUsage + 5),
    exposureReduction: Math.min(100, item.exposureReduction + 4)
  }));

  const activeData = timeRange === 'weekly' ? EXPOSURE_HISTORY : monthlyData;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* HEADER SECTION */}
      <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-pink-500/10 rounded-xl border border-pink-550/15 flex items-center justify-center text-pink-400 animate-pulse">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 font-display">Personal Pollution Passport</h3>
            <p className="text-xs text-slate-400">Comprehensive health telemetry and cumulative particle tracking.</p>
          </div>
        </div>

        {/* Time toggle */}
        <div className="bg-slate-950/60 p-1 border border-white/[0.04] rounded-xl flex">
          <button
            onClick={() => setTimeRange('weekly')}
            className={`text-[10px] font-mono px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
              timeRange === 'weekly' ? 'bg-pink-500/20 text-pink-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            WEEKLY LOGS
          </button>
          <button
            onClick={() => setTimeRange('monthly')}
            className={`text-[10px] font-mono px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
              timeRange === 'monthly' ? 'bg-pink-500/20 text-pink-400 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            MONTHLY METRIC
          </button>
        </div>
      </div>

      {/* CORE STATS SUMMARY PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Cumulative exposure */}
        <div className="bento-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/5 rounded-full blur-xl transition-all duration-500 group-hover:scale-125"></div>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">CUMULATIVE EXPOSURE</p>
          <h3 className="text-3xl font-black text-slate-100 mt-1 leading-none font-display">
            {timeRange === 'weekly' ? '41.5' : '162.0'}{' '}
            <span className="text-xs font-mono text-slate-400">AQI-hrs</span>
          </h3>
          <p className="text-[9px] text-emerald-450 flex items-center gap-1 mt-2 font-semibold">
            <TrendingDown className="w-3.5 h-3.5" /> 18% lower than SF average
          </p>
        </div>

        {/* Hours spent in toxic air */}
        <div className="bento-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl transition-all duration-500 group-hover:scale-125"></div>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">UNHEALTHY AIR DURATION</p>
          <h3 className="text-3xl font-black text-amber-400 mt-1 leading-none font-display">
            {timeRange === 'weekly' ? '1.8' : '6.4'}{' '}
            <span className="text-xs font-mono text-slate-400">hrs</span>
          </h3>
          <p className="text-[9px] text-slate-450 mt-2 font-semibold">Aqi reading recorded &gt; 100</p>
        </div>

        {/* Most polluted place visited */}
        <div className="bento-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/5 rounded-full blur-xl transition-all duration-500 group-hover:scale-125"></div>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">MOST CONGESTED AREA</p>
          <h3 className="text-sm font-black text-slate-100 mt-1.5 truncate font-display">
            Metro Transit Bypass
          </h3>
          <p className="text-[9px] text-red-400 flex items-center gap-1 mt-2.5 font-mono">
            <AlertTriangle className="w-3.5 h-3.5" /> Sector 3 Peak (164 AQI)
          </p>
        </div>

        {/* Clean Route Usage Index */}
        <div className="bento-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl transition-all duration-500 group-hover:scale-125"></div>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">CLEAN ROUTE USAGE</p>
          <h3 className="text-3xl font-black text-emerald-450 mt-1 leading-none font-display">
            {timeRange === 'weekly' ? '76' : '82'}{' '}
            <span className="text-xs font-mono text-slate-400">%</span>
          </h3>
          <p className="text-[9px] text-emerald-450 flex items-center gap-1 mt-2 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> Excellent bypass rating
          </p>
        </div>
      </div>

      {/* GRAPH SPLITS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LINE CHART: DAILY EXPOSURE OVER TIME */}
        <div className="lg:col-span-6 bento-card bento-card-pink p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-pink-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Exposure Index Profile
              </span>
              <span className="text-[10px] text-slate-500 font-mono">AQI LIMITS REPORT</span>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Tracks the average environmental particulate conditions present in your microclimate space throughout active travel logs.
            </p>
          </div>

          <div className="h-56 w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="exposurePassportGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.02)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" stroke="#475569" tickLine={false} />
                <YAxis stroke="#475569" tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#f43f5e', fontWeight: 'bold' }}
                />
                <Area
                  type="monotone"
                  dataKey="dailyExposure"
                  stroke="#f43f5e"
                  strokeWidth="3"
                  fillOpacity={1}
                  fill="url(#exposurePassportGrad)"
                  name="Avg Exposure AQI"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-slate-500 text-center mt-4 uppercase font-mono">
            Line shows actual micro-exposure indices logged by ESP32.
          </p>
        </div>

        {/* BAR CHART: CLEAN ROUTE BENEFIT OVER TIME */}
        <div className="lg:col-span-6 bento-card bento-card-emerald p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-emerald-450 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Footprints className="w-4.5 h-4.5" /> Clean Route Reduction Index
              </span>
              <span className="text-[10px] text-slate-500 font-mono">REDUCTIONS CHART</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Compares your Clean Route bypass adherence to the estimated absolute pollution inhalation points bypassed.
            </p>
          </div>

          <div className="h-56 w-full font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.02)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" stroke="#475569" tickLine={false} />
                <YAxis stroke="#475569" tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontFamily: 'monospace' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar dataKey="cleanRouteUsage" fill="#10b981" name="Clean Route %" radius={[4, 4, 0, 0]} />
                <Bar dataKey="exposureReduction" fill="#06b6d4" name="Exposure Reduced %" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-slate-500 text-center mt-4 uppercase font-mono">
            Bypassing traffic roads reduces heavy metal deposits.
          </p>
        </div>

      </div>

    </div>
  );
}
