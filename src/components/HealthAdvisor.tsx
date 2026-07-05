import React from 'react';
import { 
  Baby, Sparkles, Wind, Activity, Dumbbell, Briefcase, Heart, 
  PawPrint, Shield, HelpCircle, Eye, AlertCircle, CheckCircle2, 
  Sparkle, ShieldAlert, ArrowUpRight, Home, RefreshCw, CalendarRange
} from 'lucide-react';
import { HealthProfile, HealthProfileId, DailyActivityItem } from '../types';
import { HEALTH_PROFILES, DAILY_PLANNER_ITEMS } from '../utils/mockData';

interface HealthAdvisorProps {
  activeProfileId: HealthProfileId;
  setActiveProfileId: (id: HealthProfileId) => void;
  indoorAqi: number;
  outdoorAqi: number;
}

export default function HealthAdvisor({
  activeProfileId,
  setActiveProfileId,
  indoorAqi,
  outdoorAqi
}: HealthAdvisorProps) {
  
  const activeProfile = HEALTH_PROFILES.find(p => p.id === activeProfileId) || HEALTH_PROFILES[0];

  const getProfileIcon = (iconName: string) => {
    switch (iconName) {
      case 'Baby': return <Baby className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      case 'Wind': return <Wind className="w-5 h-5" />;
      case 'Activity': return <Activity className="w-5 h-5" />;
      case 'Dumbbell': return <Dumbbell className="w-5 h-5" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5" />;
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'PawPrint': return <PawPrint className="w-5 h-5" />;
      default: return <Shield className="w-5 h-5" />;
    }
  };

  // Evaluate indoor advice
  const getIndoorAdvice = (inAqi: number, outAqi: number) => {
    const isOutdoorWorse = outAqi > inAqi;
    const indoorSafetyScore = Math.max(10, 100 - inAqi);

    return {
      score: indoorSafetyScore,
      openWindows: outAqi < 45 && inAqi > 30, // open if outdoor is pure and indoor is stale
      usePurifier: inAqi > 40,
      avoidCooking: inAqi > 60,
      explanation: isOutdoorWorse 
        ? "Outdoor air is more congested than your filtered indoor sanctuary. Keep window gaskets closed tightly to prevent microclimate infiltration."
        : "Outdoor air is currently pristine. Open dual-aspect windows for 20 minutes to purge accumulated indoor carbon dioxide and VOCs naturally."
    };
  };

  const indoorAdvisor = getIndoorAdvice(indoorAqi, outdoorAqi);

  const getSafetyLevelColor = (lvl: 'Excellent' | 'Safe' | 'Caution' | 'Unsafe') => {
    switch (lvl) {
      case 'Excellent': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
      case 'Safe': return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20';
      case 'Caution': return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
      case 'Unsafe': return 'bg-red-500/15 text-red-400 border-red-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* PROFILE SELECTION BAR */}
      <div className="bento-card p-5">
        <p className="text-[10px] font-mono text-slate-500 tracking-wider uppercase mb-3.5">SELECT YOUR PERSONAL HEALTH MODE PROFILE</p>
        <div className="grid grid-cols-3 md:grid-cols-9 gap-2">
          {HEALTH_PROFILES.map(prof => {
            const isSel = prof.id === activeProfileId;
            return (
              <button
                key={prof.id}
                onClick={() => setActiveProfileId(prof.id)}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition-all text-center gap-1.5 cursor-pointer ${
                  isSel 
                    ? 'bg-emerald-400 text-slate-950 font-black border-emerald-400 scale-105 shadow-lg shadow-emerald-500/10' 
                    : 'bg-slate-950/20 border-white/[0.02] hover:border-white/[0.06] text-slate-400 hover:text-slate-200'
                }`}
              >
                {getProfileIcon(prof.icon)}
                <span className="text-[10px] tracking-tight font-medium leading-none truncate max-w-full">
                  {prof.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DETAILED ADVICE & INDOOR SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* PROFILE PROFILE SPECS CARD */}
        <div className="lg:col-span-4 bento-card bento-card-emerald p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 border-b border-white/[0.04] pb-3.5 mb-4">
              <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/15 flex items-center justify-center">
                {getProfileIcon(activeProfile.icon)}
              </div>
              <div>
                <h4 className="text-base font-bold text-white font-display">{activeProfile.name}</h4>
                <p className="text-xs text-slate-400 font-mono">Restricted Threshold: {activeProfile.restrictedAqiThreshold} AQI</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed italic mb-5">
              "{activeProfile.description}"
            </p>

            <div className="space-y-4">
              <p className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">AI PROTECTIVE PROTOCOLS</p>
              <div className="space-y-2.5">
                {activeProfile.advice.map((adv, idx) => (
                  <div key={idx} className="bg-slate-950/40 p-3 border border-white/[0.03] rounded-xl flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-450 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 leading-relaxed">{adv}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-[9px] font-mono text-slate-500 uppercase mt-6 pt-4 border-t border-white/[0.04] text-center">
            Mode automatically alters threshold alert triggers.
          </div>
        </div>

        {/* AI DAILY PLANNER SCHEDULE */}
        <div className="lg:col-span-5 bento-card bento-card-indigo p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <CalendarRange className="w-4.5 h-4.5" /> AI Daily Planner Grid
              </span>
              <span className="text-[10px] text-slate-500 font-mono font-bold">HOURLY OPTIMIZER</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Our hourly forecasting curves isolate optimal times to run, walk pets, or let children play based on expected vehicular ozone spikes.
            </p>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {DAILY_PLANNER_ITEMS.map((item, idx) => {
                // Adjust predicted safety value depending on profile restriction!
                let isRestricted = item.aqiPredict > activeProfile.restrictedAqiThreshold;
                let statusLabel = isRestricted ? 'Caution' : item.safetyLevel;
                return (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-2.5 bg-slate-950/20 border border-white/[0.02] hover:border-white/[0.06] rounded-xl transition-all"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-xs font-semibold text-slate-200 truncate">{item.activity}</p>
                      <p className="text-[10px] font-mono text-slate-450 flex items-center gap-1 mt-0.5">
                        <Home className="w-3 h-3 text-indigo-400" /> Best window: {item.bestTime}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 border rounded-full ${getSafetyLevelColor(statusLabel as any)}`}>
                        {statusLabel.toUpperCase()}
                      </span>
                      <p className="text-[10px] font-mono text-slate-500 mt-1">AQI Predict: {item.aqiPredict}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-[9px] font-mono text-slate-500 uppercase mt-4 text-center">
            Evaluations synchronize to local satellite feeds.
          </div>
        </div>

        {/* AI INDOOR AIR ADVISOR CARDS */}
        <div className="lg:col-span-3 bento-card bento-card-cyan p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-3.5 mb-4">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Home className="w-4 h-4" /> Indoor Air Advisor
              </span>
              <span className="text-[10px] font-mono text-slate-500">HOME HUB</span>
            </div>

            {/* Safety index */}
            <div className="bg-slate-950/40 p-4 border border-white/[0.03] rounded-2xl text-center mb-4">
              <span className="text-[9px] font-mono text-slate-550 block font-bold">INDOOR SAFETY LEVEL</span>
              <h3 className="text-4xl font-black text-white mt-1 leading-none">{indoorAdvisor.score} <span className="text-xs font-mono text-emerald-400">/100</span></h3>
              <p className="text-[10px] text-slate-400 mt-1.5">Microclimate aggregate score</p>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-mono text-slate-500 uppercase">SUGGESTED DISPERSAL POLICIES</p>
              
              {/* Windows Toggle */}
              <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
                indoorAdvisor.openWindows 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                  : 'bg-slate-950/20 border-white/[0.02] text-slate-450'
              }`}>
                <span className="text-xs font-semibold">Open Air Windows</span>
                <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-950/60 rounded">
                  {indoorAdvisor.openWindows ? "RECOMMENDED" : "KEEP CLOSED"}
                </span>
              </div>

              {/* Air Purifier Toggle */}
              <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
                indoorAdvisor.usePurifier 
                  ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300' 
                  : 'bg-emerald-500/10 border-emerald-500/10 text-emerald-450'
              }`}>
                <span className="text-xs font-semibold">HEPA Purifier</span>
                <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-950/60 rounded">
                  {indoorAdvisor.usePurifier ? "RUN ON HIGH" : "ECO STANDBY"}
                </span>
              </div>

              {/* Cooking alert */}
              <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
                indoorAdvisor.avoidCooking 
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' 
                  : 'bg-slate-950/20 border-white/[0.02] text-slate-450'
              }`}>
                <span className="text-xs font-semibold">Stove Range Ventilation</span>
                <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-950/60 rounded">
                  {indoorAdvisor.avoidCooking ? "ACTIVATE FAN" : "STANDBY"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/40 p-3.5 border border-white/[0.03] rounded-xl text-[10px] text-slate-400 leading-relaxed mt-4">
            {indoorAdvisor.explanation}
          </div>
        </div>

      </div>

    </div>
  );
}
