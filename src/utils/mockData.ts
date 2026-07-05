import { HealthProfile, AirMetrics, RouteDetail, MunicipalAlert, ExposureRecord, CommunitySensor, DailyActivityItem } from "../types";

export const HEALTH_PROFILES: HealthProfile[] = [
  {
    id: 'general' as any,
    name: 'General Mode',
    icon: 'Shield',
    description: 'Standard advice for healthy adults with typical exposure guidelines.',
    advice: [
      'Outdoor activities are completely safe.',
      'Open windows to refresh indoor air for 30 mins.',
      'No specialized safety equipment is necessary.'
    ],
    restrictedAqiThreshold: 100
  },
  {
    id: 'child',
    name: 'Child Mode',
    icon: 'Baby',
    description: 'Sensitive respiratory guidelines focused on children outdoor play.',
    advice: [
      'Limit high-intensity running when AQI exceeds 80.',
      'Optimize play times in the morning before vehicle commute smog peak.',
      'Prefer parks with dense mature tree canopies.'
    ],
    restrictedAqiThreshold: 80
  },
  {
    id: 'pregnancy',
    name: 'Pregnancy Mode',
    icon: 'Sparkles',
    description: 'Prenatal cardiovascular safeguards and microparticle filters.',
    advice: [
      'Avoid walking near congested highway bridges.',
      'Take rest breaks in indoor environments with HEPA filters.',
      'Stay hydrated; water aids in cellular environmental clearance.'
    ],
    restrictedAqiThreshold: 75
  },
  {
    id: 'allergy',
    name: 'Allergy Mode',
    icon: 'Wind',
    description: 'Pollen, dust, and ozone irritation alerts and filters.',
    advice: [
      'Keep windows closed during high morning pollen counts.',
      'Rinse skin and garments after extended garden exposures.',
      'Utilize sunglasses to limit physical ocular exposure.'
    ],
    restrictedAqiThreshold: 90
  },
  {
    id: 'asthma',
    name: 'Asthma Mode',
    icon: 'Activity',
    description: 'Strict rapid-action safeguards for highly reactive airways.',
    advice: [
      'Carry quick-relief rescue medication on all routes.',
      'Avoid high-intensity aerobic exercise when AQI > 60.',
      'Pre-filter cold air with a breathable scarf or light face mask.'
    ],
    restrictedAqiThreshold: 60
  },
  {
    id: 'fitness',
    name: 'Fitness Mode',
    icon: 'Dumbbell',
    description: 'Optimized intervals for runners, cyclists, and cardiorespiratory athletes.',
    advice: [
      'Best cardiovascular conditions occur when wind speed exceeds 8 km/h.',
      'Avoid arterial highways; road traffic pollution spikes local PM2.5 by 300%.',
      'Optimize training inside green zones/wooded circuits.'
    ],
    restrictedAqiThreshold: 95
  },
  {
    id: 'worker',
    name: 'Outdoor Worker Mode',
    icon: 'Briefcase',
    description: 'Continuous exposure protective modes for manual and transit workers.',
    advice: [
      'Wear a fitted particulate respirator (N95 or FFP2) during long shifts.',
      'Rotate to ventilated rest pods every 2 hours.',
      'Acknowledge that physical fatigue accelerates particle inhalation.'
    ],
    restrictedAqiThreshold: 100
  },
  {
    id: 'senior',
    name: 'Senior Citizen Mode',
    icon: 'Heart',
    description: 'Mild pacing and cardiopulmonary strain mitigations.',
    advice: [
      'Engage in light low-impact walking on low-pollution routes.',
      'Avoid steep climbs during hazy or humid afternoons.',
      'Monitor indoor relative humidity closely (keep between 40-50%).'
    ],
    restrictedAqiThreshold: 70
  },
  {
    id: 'pet',
    name: 'Pet Mode',
    icon: 'PawPrint',
    description: 'Dog-walking limits based on ground-level vehicle exhaustion.',
    advice: [
      'Walk pets away from the level of vehicle exhaust pipes (near curbs).',
      'Wash paws after walks to remove heavy metal dust.',
      'Shorten outdoor duration if pet displays accelerated breathing.'
    ],
    restrictedAqiThreshold: 85
  }
];

export const INITIAL_OUTDOOR_METRICS: AirMetrics = {
  aqi: 42,
  pm1_0: 6,
  pm2_5: 11,
  pm10: 22,
  voc: 0.12,
  co: 0.35,
  no2: 12,
  temperature: 24,
  humidity: 58,
  windSpeed: 10,
  windDirection: 'ENE'
};

export const INITIAL_INDOOR_METRICS: AirMetrics = {
  aqi: 28,
  pm1_0: 3,
  pm2_5: 5,
  pm10: 10,
  voc: 0.08,
  co: 0.15,
  no2: 4,
  temperature: 22,
  humidity: 45,
  windSpeed: 1,
  windDirection: 'None'
};

export const SAMPLE_ROUTES: RouteDetail[] = [
  {
    id: 'fastest',
    name: 'Fastest Route (Transit Bypass)',
    distance: '3.8 km',
    duration: '11 mins',
    avgAqi: 118,
    exposureScore: 85,
    description: 'High vehicle volume. Path is directly adjacent to structural industrial depots.',
    color: '#ef4444', // Red
    points: [[100, 380], [180, 320], [350, 320], [420, 240], [500, 100]]
  },
  {
    id: 'shortest',
    name: 'Shortest Route (Central District)',
    distance: '3.2 km',
    duration: '14 mins',
    avgAqi: 82,
    exposureScore: 62,
    description: 'Medium traffic. Traverses commercial sectors and active road construction.',
    color: '#f97316', // Orange
    points: [[100, 380], [220, 380], [300, 280], [380, 180], [500, 100]]
  },
  {
    id: 'cleanest',
    name: 'Cleanest Route (Parkside Greenway)',
    distance: '4.6 km',
    duration: '17 mins',
    avgAqi: 24,
    exposureScore: 18,
    description: 'Passes through lakeside tree canopies and designated walking paths.',
    color: '#22c55e', // Green
    points: [[100, 380], [120, 240], [220, 140], [380, 120], [500, 100]]
  },
  {
    id: 'lowest-exposure',
    name: 'Lowest Exposure (Suburban Loop)',
    distance: '4.9 km',
    duration: '19 mins',
    avgAqi: 31,
    exposureScore: 23,
    description: 'Slightly longer loop avoiding arterial crossings, high vegetation barriers.',
    color: '#06b6d4', // Cyan
    points: [[100, 380], [110, 410], [320, 410], [480, 280], [500, 100]]
  }
];

export const INITIAL_MUNICIPAL_ALERTS: MunicipalAlert[] = [
  {
    id: 'MA-001',
    location: 'Metro Expressway Crossing (Sector 3)',
    gps: { lat: 37.7782, lng: -122.4124 },
    aqi: 164,
    source: 'Arterial Gridlock & Road Construction Resuspension',
    confidence: 94,
    evidence: 'Persistent ESP32 crowdsourced sensor spikes > 150 ug/m³ for 45 minutes.',
    suggestedAction: 'Water aerosols spraying and heavy construction dampening.',
    status: 'completed',
    timestamp: '09:15 AM',
    responseTime: '18 mins',
    beforeAqi: 164,
    afterAqi: 52,
    effectiveness: 68
  },
  {
    id: 'MA-002',
    location: 'North Commercial Trade Zone',
    gps: { lat: 37.7891, lng: -122.4014 },
    aqi: 145,
    source: 'Suspected Open Trash Burning near logistics yard',
    confidence: 88,
    evidence: 'High VOC (1.4ppm) and CO (2.8ppm) recorded at dual nodes.',
    suggestedAction: 'Municipal drone check and site environmental code patrol.',
    status: 'active',
    timestamp: '11:40 AM',
    beforeAqi: 145
  },
  {
    id: 'MA-003',
    location: 'West industrial Depot Corridor',
    gps: { lat: 37.7651, lng: -122.4312 },
    aqi: 182,
    source: 'Boiler Leakage and chemical flue dust venting',
    confidence: 91,
    evidence: 'Direct plume image telemetry matched with satellite PM10 anomalies.',
    suggestedAction: 'Enforce factory wet-sweepers and temporarily restrict venting valves.',
    status: 'pending',
    timestamp: '12:05 PM',
    beforeAqi: 182
  }
];

export const EXPOSURE_HISTORY: ExposureRecord[] = [
  { date: 'Mon', dailyExposure: 32, weeklyExposure: 38, cleanRouteUsage: 80, exposureReduction: 35 },
  { date: 'Tue', dailyExposure: 48, weeklyExposure: 40, cleanRouteUsage: 60, exposureReduction: 20 },
  { date: 'Wed', dailyExposure: 110, weeklyExposure: 52, cleanRouteUsage: 30, exposureReduction: 5 },
  { date: 'Thu', dailyExposure: 28, weeklyExposure: 48, cleanRouteUsage: 100, exposureReduction: 42 },
  { date: 'Fri', dailyExposure: 35, weeklyExposure: 45, cleanRouteUsage: 90, exposureReduction: 38 },
  { date: 'Sat', dailyExposure: 22, weeklyExposure: 42, cleanRouteUsage: 100, exposureReduction: 45 },
  { date: 'Sun', dailyExposure: 26, weeklyExposure: 40, cleanRouteUsage: 100, exposureReduction: 44 }
];

export const COMMUNITY_SENSORS: CommunitySensor[] = [
  { id: 'CS-01', name: 'Oak Park Playground Node', lat: 37.7710, lng: -122.4250, aqi: 18, status: 'online', reporter: 'Emma Watson', timestamp: '10 mins ago' },
  { id: 'CS-02', name: 'Lakeside Greenway Sensor', lat: 37.7820, lng: -122.4350, aqi: 24, status: 'online', reporter: 'David K.', timestamp: '3 mins ago' },
  { id: 'CS-03', name: 'Bayside Secondary School', lat: 37.7600, lng: -122.4110, aqi: 56, status: 'online', reporter: 'School Board', timestamp: 'Just now' },
  { id: 'CS-04', name: 'Downtown Central Bus Stop', lat: 37.7850, lng: -122.4050, aqi: 124, status: 'online', reporter: 'Commute-Watch', timestamp: '12 mins ago' },
  { id: 'CS-05', name: 'East Industrial Gate 2', lat: 37.7550, lng: -122.3950, aqi: 178, status: 'online', reporter: 'Logistics Monitor', timestamp: '1 hour ago' }
];

export const DAILY_PLANNER_ITEMS: DailyActivityItem[] = [
  { activity: 'Walking / Dog Walking', bestTime: '06:00 AM - 08:30 AM', aqiPredict: 32, safetyLevel: 'Excellent' },
  { activity: 'Children Outdoor Play', bestTime: '09:00 AM - 11:30 AM', aqiPredict: 45, safetyLevel: 'Safe' },
  { activity: 'Cycling Workout', bestTime: '07:00 AM - 09:30 AM', aqiPredict: 38, safetyLevel: 'Excellent' },
  { activity: 'High-Intensity Jogging', bestTime: '08:00 AM - 10:00 AM', aqiPredict: 42, safetyLevel: 'Safe' },
  { activity: 'Outdoor Worker Shift', bestTime: 'Avoid 01:00 PM - 04:30 PM (Peak Ozone)', aqiPredict: 88, safetyLevel: 'Caution' },
  { activity: 'Pregnancy Walk', bestTime: '06:30 AM - 08:00 AM', aqiPredict: 28, safetyLevel: 'Excellent' }
];

export const MAP_HOTSPOTS = [
  { id: 'hotspot-1', name: 'Gridlock Bypass Area', type: 'Traffic', lat: 37.7782, lng: -122.4124, radius: 45, level: 'high', aqi: 164 },
  { id: 'hotspot-2', name: 'Steel Mill Depot', type: 'Industrial', lat: 37.7550, lng: -122.3950, radius: 60, level: 'hazardous', aqi: 178 },
  { id: 'hotspot-3', name: 'Main Street Excavation', type: 'Construction', lat: 37.7891, lng: -122.4014, radius: 35, level: 'moderate', aqi: 98 },
  { id: 'green-1', name: 'Golden Gate Park South', type: 'Green Zone', lat: 37.7710, lng: -122.4250, radius: 50, level: 'clean', aqi: 18 },
  { id: 'green-2', name: 'Lakeside Bio-Reserve', type: 'Green Zone', lat: 37.7820, lng: -122.4350, radius: 40, level: 'clean', aqi: 24 }
];
