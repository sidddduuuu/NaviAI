import axios from 'axios';
import { StormAlert, Waypoint } from '../types';

interface StormData {
  name: string;
  category: string;
  coordinates: [number, number];
  windSpeed: number;
  movementDirection: number;
  movementSpeed: number;
}

let cachedStorms: StormData[] | null = null;
let cacheTime = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// NOAA NHC ArcGIS endpoint for active tropical cyclones
const NHC_ATLANTIC = 'https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/Active_Hurricanes_v1/FeatureServer/2/query?where=1%3D1&outFields=*&f=geojson';
const NHC_PACIFIC = 'https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/Active_Hurricanes_v1/FeatureServer/0/query?where=1%3D1&outFields=*&f=geojson';

function haversineDistanceNm(c1: [number, number], c2: [number, number]): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const [lon1, lat1] = c1;
  const [lon2, lat2] = c2;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 3440.065 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchStorms(): Promise<StormData[]> {
  const now = Date.now();
  if (cachedStorms && now - cacheTime < CACHE_DURATION) {
    return cachedStorms;
  }

  const storms: StormData[] = [];

  for (const url of [NHC_ATLANTIC, NHC_PACIFIC]) {
    try {
      const resp = await axios.get(url, { timeout: 10000 });
      const features = resp.data?.features || [];

      for (const f of features) {
        const props = f.properties || {};
        const coords = f.geometry?.coordinates;
        if (!coords) continue;

        storms.push({
          name: props.STORMNAME || props.Name || 'Unknown',
          category: props.STORMTYPE || props.Category || 'Tropical',
          coordinates: [coords[0], coords[1]],
          windSpeed: props.INTENSITY || props.WindSpeed || 0,
          movementDirection: props.STORMBEARING || 0,
          movementSpeed: props.STORMSPEED || 0,
        });
      }
    } catch (err: any) {
      console.log('Storm fetch from', url, 'failed:', err.message);
    }
  }

  cachedStorms = storms;
  cacheTime = now;
  return storms;
}

function classifyThreat(distNm: number, windSpeed: number): StormAlert['threatLevel'] {
  if (distNm < 100 && windSpeed > 64) return 'critical';
  if (distNm < 200) return 'high';
  if (distNm < 400) return 'medium';
  return 'low';
}

export async function getActiveStorms(): Promise<StormData[]> {
  return fetchStorms();
}

export async function checkStormsAlongRoute(waypoints: Waypoint[]): Promise<StormAlert[]> {
  const storms = await fetchStorms();
  if (storms.length === 0 || waypoints.length === 0) return [];

  return storms.map(storm => {
    let minDist = Infinity;
    for (const wp of waypoints) {
      const d = haversineDistanceNm(storm.coordinates, wp.coordinates);
      if (d < minDist) minDist = d;
    }

    return {
      ...storm,
      distanceFromRouteNm: Math.round(minDist),
      threatLevel: classifyThreat(minDist, storm.windSpeed),
    };
  }).filter(s => s.distanceFromRouteNm < 1000); // Only report storms within 1000nm
}
