import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point, polygon } from '@turf/helpers';
import { Waypoint, RiskZone } from '../types';
import riskZonesData from '../data/riskZones.json';

interface RiskZoneEntry {
  name: string;
  type: 'piracy' | 'conflict' | 'sanctions' | 'environmental';
  severity: 'low' | 'medium' | 'high';
  polygon: { type: 'Polygon'; coordinates: number[][][] };
  mitigation: string;
}

const zones: RiskZoneEntry[] = riskZonesData as RiskZoneEntry[];

export function checkRiskZones(waypoints: Waypoint[]): RiskZone[] {
  return zones.map(zone => {
    const poly = polygon(zone.polygon.coordinates as any);
    let intersects = false;

    for (const wp of waypoints) {
      const pt = point([wp.coordinates[0], wp.coordinates[1]]);
      if (booleanPointInPolygon(pt, poly)) {
        intersects = true;
        break;
      }
    }

    return {
      name: zone.name,
      type: zone.type,
      severity: zone.severity,
      polygon: zone.polygon as any,
      routeIntersects: intersects,
      mitigation: zone.mitigation,
    };
  }).filter(z => z.routeIntersects);
}
