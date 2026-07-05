export interface LocationGPS {
  lat: number;
  lng: number;
}

export type HealthProfileId =
  | 'child'
  | 'pregnancy'
  | 'allergy'
  | 'asthma'
  | 'fitness'
  | 'cycling'
  | 'worker'
  | 'senior'
  | 'pet';

export interface HealthProfile {
  id: HealthProfileId;
  name: string;
  icon: string;
  description: string;
  advice: string[];
  restrictedAqiThreshold: number;
}

export interface AirMetrics {
  aqi: number;
  pm1_0: number;
  pm2_5: number;
  pm10: number;
  voc: number; // ppm
  co: number; // ppm
  no2: number; // ppb
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
}

export interface PollutionFingerprint {
  traffic: number;
  construction: number;
  garbageBurning: number;
  industry: number;
  confidenceScore: number;
  reasoning: string;
}

export interface RouteDetail {
  id: string;
  name: string; // "Fastest", "Shortest", "Cleanest", "Lowest Exposure"
  distance: string; // e.g. "4.2 km"
  duration: string; // e.g. "12 mins"
  avgAqi: number;
  exposureScore: number; // 0-100 index
  description: string;
  color: string;
  points: [number, number][]; // coordinates for custom SVG/canvas route plotting
}

export interface MunicipalAlert {
  id: string;
  location: string;
  gps: LocationGPS;
  aqi: number;
  source: string;
  confidence: number;
  evidence: string;
  suggestedAction: string;
  status: 'pending' | 'active' | 'completed';
  timestamp: string;
  responseTime?: string; // in mins
  beforeAqi: number;
  afterAqi?: number;
  effectiveness?: number; // % reduction
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface ExposureRecord {
  date: string;
  dailyExposure: number; // avg AQI exposed to
  weeklyExposure: number;
  cleanRouteUsage: number; // % times clean route used
  exposureReduction: number; // % reduction
}

export interface CommunitySensor {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  status: 'online' | 'offline';
  reporter: string;
  timestamp: string;
}

export interface DailyActivityItem {
  activity: string;
  bestTime: string;
  aqiPredict: number;
  safetyLevel: 'Excellent' | 'Safe' | 'Caution' | 'Unsafe';
}
