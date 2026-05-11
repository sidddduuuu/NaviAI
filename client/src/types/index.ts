export interface Port {
  id: string;
  name: string;
  city: string;
  country: string;
  coordinates: [number, number]; // [lng, lat]
}

export interface RouteRequest {
  origin: Port;
  destination: Port;
  vesselSpeedKnots?: number;
  vesselFuelTonsPerDay?: number;
}

export interface RouteResponse {
  route: GeoJSONFeature;
  distanceNm: number;
  waypoints: Waypoint[];
  weather: WaypointWeather[];
  storms: StormAlert[];
  riskZones: RiskZone[];
  voyageSummary: VoyageSummary;
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  properties: Record<string, unknown>;
}

export interface Waypoint {
  index: number;
  coordinates: [number, number];
  distanceFromStartNm: number;
  estimatedArrival: string;
}

export interface WaypointWeather {
  waypointIndex: number;
  coordinates: [number, number];
  waveHeight: number;
  waveDirection: number;
  wavePeriod: number;
  windWaveHeight: number;
  swellWaveHeight: number;
  oceanCurrentVelocity: number;
  oceanCurrentDirection: number;
  seaSurfaceTemp: number;
  severity: 'calm' | 'moderate' | 'rough' | 'severe';
}

export interface StormAlert {
  name: string;
  category: string;
  coordinates: [number, number];
  windSpeed: number;
  movementDirection: number;
  movementSpeed: number;
  distanceFromRouteNm: number;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface RiskZone {
  name: string;
  type: 'piracy' | 'conflict' | 'sanctions' | 'environmental';
  severity: 'low' | 'medium' | 'high';
  polygon: { type: 'Polygon'; coordinates: [number, number][][] };
  routeIntersects: boolean;
  mitigation: string;
}

export interface VoyageSummary {
  totalDistanceNm: number;
  estimatedDurationHours: number;
  estimatedFuelTons: number;
  averageWaveHeight: number;
  maxWaveHeight: number;
  overallRiskScore: number;
  riskLevel: 'low' | 'moderate' | 'high' | 'extreme';
  mitigationRecommendations: string[];
}
