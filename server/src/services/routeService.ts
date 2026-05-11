import { Waypoint } from '../types';

const searoute = require('searoute-js');

function haversineDistanceNm(
  coord1: [number, number],
  coord2: [number, number]
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const [lon1, lat1] = coord1;
  const [lon2, lat2] = coord2;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const R_NM = 3440.065; // Earth radius in nautical miles
  return R_NM * c;
}

export function calculateRoute(
  originCoords: [number, number],
  destCoords: [number, number]
): { route: any; distanceNm: number } {
  const origin = {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: originCoords },
    properties: {},
  };
  const dest = {
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: destCoords },
    properties: {},
  };

  const route = searoute(origin, dest);
  const distanceNm = route.properties?.length || 0;

  return { route, distanceNm };
}

export function sampleWaypoints(
  route: any,
  count: number,
  vesselSpeedKnots: number
): Waypoint[] {
  const coords: [number, number][] = route.geometry.coordinates;
  if (coords.length < 2) return [];

  // Build cumulative distance array
  const cumDist: number[] = [0];
  for (let i = 1; i < coords.length; i++) {
    cumDist.push(cumDist[i - 1] + haversineDistanceNm(coords[i - 1], coords[i]));
  }
  const totalDist = cumDist[cumDist.length - 1];
  if (totalDist === 0) return [];

  const totalDistNm = route.properties?.length || totalDist;
  const interval = totalDist / (count - 1);
  const now = new Date();
  const waypoints: Waypoint[] = [];

  for (let i = 0; i < count; i++) {
    const targetDist = Math.min(i * interval, totalDist);

    // Find segment via binary search
    let lo = 0,
      hi = cumDist.length - 1;
    while (lo < hi - 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (cumDist[mid] <= targetDist) lo = mid;
      else hi = mid;
    }

    const segLen = cumDist[hi] - cumDist[lo];
    const frac = segLen > 0 ? (targetDist - cumDist[lo]) / segLen : 0;
    const lng = coords[lo][0] + frac * (coords[hi][0] - coords[lo][0]);
    const lat = coords[lo][1] + frac * (coords[hi][1] - coords[lo][1]);

    const distFromStartNm = (targetDist / totalDist) * totalDistNm;
    const etaHours = distFromStartNm / vesselSpeedKnots;
    const eta = new Date(now.getTime() + etaHours * 3600 * 1000);

    waypoints.push({
      index: i,
      coordinates: [parseFloat(lng.toFixed(4)), parseFloat(lat.toFixed(4))],
      distanceFromStartNm: Math.round(distFromStartNm),
      estimatedArrival: eta.toISOString(),
    });
  }

  return waypoints;
}
