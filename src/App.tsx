import React, { useState } from 'react';
import { 
  Wind, Map, TrendingUp, Heart, Award, Building2, LogOut, 
  User, RefreshCw, Layers, ShieldAlert, Sparkles
} from 'lucide-react';

import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import MapSection from './components/MapSection';
import AIPredictions from './components/AIPredictions';
import HealthAdvisor from './components/HealthAdvisor';
import PollutionPassport from './components/PollutionPassport';
import MunicipalPortal from './components/MunicipalPortal';
import AIChatBot from './components/AIChatBot';

import { LocationGPS, AirMetrics, HealthProfileId } from './types';
import { INITIAL_OUTDOOR_METRICS, INITIAL_INDOOR_METRICS, HEALTH_PROFILES } from './utils/mockData';

type TabId = 'dashboard' | 'map' | 'forecast' | 'health' | 'passport' | 'municipal';

export default function App() {
  // 1. Auth states
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  // 2. Active view Tab
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  // 3. Location GPS Tracking states
  const [currentGps, setCurrentGps] = useState<LocationGPS>({ lat: 37.7749, lng: -122.4194 });
  const [gpsName, setGpsName] = useState('San Francisco (SOMA Terminal)');

  // 4. Pollution telemetry states
  const [outdoorMetrics, setOutdoorMetrics] = useState<AirMetrics>(INITIAL_OUTDOOR_METRICS);
  const [indoorMetrics, setIndoorMetrics] = useState<AirMetrics>(INITIAL_INDOOR_METRICS);
  const [isBluetoothConnected, setIsBluetoothConnected] = useState(false);

  // 5. Active Health Profile Mode
  const [activeProfileId, setActiveProfileId] = useState<HealthProfileId>('asthma');

  // Triggered when user coordinates move on map
  const handleLocationAqiChange = (newAqi: number) => {
    // Dynamically scale particulate indices proportionally to represent real geographical movement!
    const ratio = newAqi / INITIAL_OUTDOOR_METRICS.aqi;
    setOutdoorMetrics({
      aqi: newAqi,
      pm1_0: Math.round(INITIAL_OUTDOOR_METRICS.pm1_0 * ratio),
      pm2_5: Math.round(INITIAL_OUTDOOR_METRICS.pm2_5 * ratio),
      pm10: Math.round(INITIAL_OUTDOOR_METRICS.pm10 * ratio),
      voc: Number((INITIAL_OUTDOOR_METRICS.voc * ratio).toFixed(2)),
      co: Number((INITIAL_OUTDOOR_METRICS.co * ratio).toFixed(2)),
      no2: Math.round(INITIAL_OUTDOOR_METRICS.no2 * ratio),
      temperature: 24,
      humidity: 58,
      windSpeed: 10,
      windDirection: 'ENE'
    });

    // Slightly adjust indoor values too representing door drafts
    const indRatio = 1 + (ratio - 1) * 0.2;
    setIndoorMetrics({
      ...INITIAL_INDOOR_METRICS,
      aqi: Math.round(INITIAL_INDOOR_METRICS.aqi * indRatio),
      pm2_5: Math.round(INITIAL_INDOOR_METRICS.pm2_5 * indRatio)
    });
  };

  // Route tracker
  const [selectedRouteId, setSelectedRouteId] = useState('cleanest');

  const getProfileName = () => {
    return HEALTH_PROFILES.find(p => p.id === activeProfileId)?.name || 'General Mode';
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
  };

  // If user is not logged in, render gorgeous boarding cards
  if (!user) {
    return <Onboarding onComplete={(loggedInUser) => setUser(loggedInUser)} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Wind },
    { id: 'map', label: 'Live GIS Map', icon: Map },
    { id: 'forecast', label: 'Predictions', icon: TrendingUp },
    { id: 'health', label: 'Health Advisor', icon: Heart },
    { id: 'passport', label: 'Exposure logs', icon: Award },
    { id: 'municipal', label: 'Smart City Node', icon: Building2 },
  ];

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            gpsLocation={{ ...currentGps, name: gpsName }}
            outdoorMetrics={outdoorMetrics}
            indoorMetrics={indoorMetrics}
            isBluetoothConnected={isBluetoothConnected}
            setIsBluetoothConnected={setIsBluetoothConnected}
            activeHealthProfileName={getProfileName()}
          />
        );
      case 'map':
        return (
          <MapSection
            currentGps={currentGps}
            setCurrentGps={setCurrentGps}
            gpsName={gpsName}
            setGpsName={setGpsName}
            onLocationAqiChange={handleLocationAqiChange}
            selectedRouteId={selectedRouteId}
            setSelectedRouteId={setSelectedRouteId}
          />
        );
      case 'forecast':
        return (
          <AIPredictions
            currentAqi={outdoorMetrics.aqi}
            temperature={outdoorMetrics.temperature}
            windSpeed={outdoorMetrics.windSpeed}
          />
        );
      case 'health':
        return (
          <HealthAdvisor
            activeProfileId={activeProfileId}
            setActiveProfileId={setActiveProfileId}
            indoorAqi={indoorMetrics.aqi}
            outdoorAqi={outdoorMetrics.aqi}
          />
        );
      case 'passport':
        return <PollutionPassport />;
      case 'municipal':
        return <MunicipalPortal />;
      default:
        return <div className="text-center py-12 text-slate-500">View not compiled.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 font-sans selection:bg-emerald-400 selection:text-slate-950 flex flex-col justify-between">
      
      {/* GLOWING AMBIENT BACKGROUND */}
      <div className="fixed top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-emerald-500/5 via-indigo-500/0 to-transparent pointer-events-none z-0"></div>

      {/* TOP DECK HEADER NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#030712]/75 backdrop-blur-md border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-400 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/15">
              <Wind className="w-5.5 h-5.5 text-slate-950" />
            </div>
            <div>
              <h1 className="text-base font-extrabold font-display tracking-tight text-white flex items-center gap-1.5">
                CleanAir Guardian
                <span className="text-[9px] font-mono font-bold text-slate-950 bg-emerald-400 px-1.5 py-0.5 rounded uppercase">AI</span>
              </h1>
              <p className="text-[9px] font-mono tracking-wider text-slate-500">microclimatic sentinel node</p>
            </div>
          </div>

          {/* User badge + Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-900/60 border border-white/[0.04] px-3.5 py-1.5 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-xs font-mono text-slate-300 font-semibold max-w-[120px] truncate">{user.name}</span>
            </div>

            <button
              onClick={handleLogout}
              className="w-10 h-10 bg-slate-900/40 hover:bg-slate-800/60 border border-white/[0.04] rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>

        </div>
      </header>

      {/* SUBNAV DECK FOR DESKTOP VIEWS */}
      <nav className="border-b border-white/[0.02] py-4 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar scroll-smooth">
            {navItems.map(item => {
              const IconComp = item.icon;
              const isAct = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabId)}
                  className={`flex items-center gap-2 py-2.5 px-4.5 rounded-2xl text-xs font-bold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                    isAct 
                      ? 'bg-slate-900/90 border border-white/[0.08] text-emerald-400 shadow-md shadow-emerald-500/5' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
                  }`}
                >
                  <IconComp className={`w-4 h-4 ${isAct ? 'text-emerald-400' : ''}`} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* CORE FRAMEWORK CONTROLLER STAGE */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {renderActiveTabContent()}
      </main>

      {/* FLOATING AI CHAT COPILOT INTEGRATION */}
      <AIChatBot
        currentAqi={outdoorMetrics.aqi}
        healthProfile={getProfileName()}
        isBluetoothConnected={isBluetoothConnected}
        gpsName={gpsName}
        metrics={outdoorMetrics}
      />

      {/* BOTTOM FOOTER SECTION */}
      <footer className="bg-slate-950/80 border-t border-slate-900 py-6 mt-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            © 2026 CleanAir Guardian AI Corp. Engineered with Google GenAI telemetry.
          </p>
          <div className="flex gap-4 text-[10px] font-mono text-slate-500 uppercase">
            <span className="text-emerald-400">● Live Satellite Dispersal feed</span>
            <span>Ref: SF-STATION-A9</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
