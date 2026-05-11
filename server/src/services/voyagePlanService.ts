import { RouteRequest, RouteResponse, VoyageSummary, WaypointWeather, StormAlert, RiskZone } from '../types';
import { calculateRoute, sampleWaypoints } from './routeService';
import { fetchWeatherForWaypoints } from './weatherService';
import { checkStormsAlongRoute } from './stormService';
import { checkRiskZones } from './riskService';

const DEFAULT_SPEED_KNOTS = 14;
const DEFAULT_FUEL_TONS_PER_DAY = 35;
const WAYPOINT_COUNT = 25;

function calculateRiskScore(
  weather: WaypointWeather[],
  storms: StormAlert[],
  riskZones: RiskZone[]
): { score: number; level: VoyageSummary['riskLevel'] } {
  let weatherScore = 0;
  for (const wp of weather) {
    if (wp.severity === 'severe') weatherScore += 25;
    else if (wp.severity === 'rough') weatherScore += 10;
    else if (wp.severity === 'moderate') weatherScore += 3;
  }
  weatherScore = Math.min(weatherScore, 40);

  let stormScore = 0;
  for (const storm of storms) {
    if (storm.distanceFromRouteNm < 100) stormScore += 30;
    else if (storm.distanceFromRouteNm < 300) stormScore += 15;
    else if (storm.distanceFromRouteNm < 500) stormScore += 5;
  }
  stormScore = Math.min(stormScore, 35);

  let zoneScore = 0;
  for (const zone of riskZones) {
    if (zone.severity === 'high') zoneScore += 15;
    else if (zone.severity === 'medium') zoneScore += 8;
    else zoneScore += 3;
  }
  zoneScore = Math.min(zoneScore, 25);

  const score = Math.min(weatherScore + stormScore + zoneScore, 100);
  let level: VoyageSummary['riskLevel'] = 'low';
  if (score > 75) level = 'extreme';
  else if (score > 50) level = 'high';
  else if (score > 25) level = 'moderate';

  return { score, level };
}

function generateMitigations(
  weather: WaypointWeather[],
  storms: StormAlert[],
  riskZones: RiskZone[]
): string[] {
  const recommendations: string[] = [];

  const severeWps = weather.filter(w => w.severity === 'severe');
  if (severeWps.length > 0) {
    recommendations.push(
      `Severe sea state expected near waypoints ${severeWps.map(w => w.waypointIndex).join(', ')}. Consider reducing speed to minimize structural stress and ensure crew safety.`
    );
  }

  const maxWave = Math.max(...weather.map(w => w.waveHeight));
  if (maxWave > 5) {
    recommendations.push(
      'Wave heights exceeding 5m forecast along route. Ensure all cargo is properly secured. Alter heading to reduce beam seas where possible.'
    );
  }

  const roughWps = weather.filter(w => w.severity === 'rough');
  if (roughWps.length > 3) {
    recommendations.push(
      'Extended period of rough seas expected. Monitor crew fatigue levels and consider scheduling additional rest periods.'
    );
  }

  for (const storm of storms) {
    if (storm.threatLevel === 'critical' || storm.threatLevel === 'high') {
      recommendations.push(
        `Tropical cyclone ${storm.name} is within ${storm.distanceFromRouteNm}nm of route. Recommend route deviation to maintain minimum 500nm clearance from storm center.`
      );
    } else if (storm.threatLevel === 'medium') {
      recommendations.push(
        `Tropical system ${storm.name} detected ${storm.distanceFromRouteNm}nm from route. Monitor storm track closely and prepare contingency deviation plan.`
      );
    }
  }

  for (const zone of riskZones) {
    recommendations.push(
      `${zone.name} (${zone.type} risk - ${zone.severity}): ${zone.mitigation}`
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      'No significant risks identified along the planned route. Maintain standard watch procedures and monitor weather updates.'
    );
  }

  return recommendations;
}

export async function calculateVoyagePlan(req: RouteRequest): Promise<RouteResponse> {
  const speed = req.vesselSpeedKnots || DEFAULT_SPEED_KNOTS;
  const fuelRate = req.vesselFuelTonsPerDay || DEFAULT_FUEL_TONS_PER_DAY;

  // 1. Calculate base sea route
  const { route, distanceNm } = calculateRoute(
    req.origin.coordinates,
    req.destination.coordinates
  );

  // 2. Sample waypoints along route
  const waypoints = sampleWaypoints(route, WAYPOINT_COUNT, speed);

  // 3-5. Fetch weather, storms, and risk zones in parallel
  const [weather, storms, riskZones] = await Promise.all([
    fetchWeatherForWaypoints(waypoints),
    checkStormsAlongRoute(waypoints),
    Promise.resolve(checkRiskZones(waypoints)),
  ]);

  // 6. Calculate voyage summary
  const avgWaveHeight =
    weather.length > 0
      ? weather.reduce((sum, w) => sum + w.waveHeight, 0) / weather.length
      : 1.0;
  const maxWaveHeight =
    weather.length > 0 ? Math.max(...weather.map(w => w.waveHeight)) : 1.0;

  // Speed adjustment for weather
  const speedLoss = avgWaveHeight / 1.5;
  const effectiveSpeed = Math.max(speed - speedLoss, speed * 0.6);
  const durationHours = distanceNm / effectiveSpeed;
  const durationDays = durationHours / 24;

  // Fuel estimation
  const weatherFuelFactor = 1 + avgWaveHeight * 0.03;
  const totalFuelTons = fuelRate * durationDays * weatherFuelFactor;

  const { score, level } = calculateRiskScore(weather, storms, riskZones);
  const mitigations = generateMitigations(weather, storms, riskZones);

  const voyageSummary: VoyageSummary = {
    totalDistanceNm: Math.round(distanceNm),
    estimatedDurationHours: Math.round(durationHours * 10) / 10,
    estimatedFuelTons: Math.round(totalFuelTons * 10) / 10,
    averageWaveHeight: Math.round(avgWaveHeight * 100) / 100,
    maxWaveHeight: Math.round(maxWaveHeight * 100) / 100,
    overallRiskScore: score,
    riskLevel: level,
    mitigationRecommendations: mitigations,
  };

  return {
    route,
    distanceNm: Math.round(distanceNm),
    waypoints,
    weather,
    storms,
    riskZones,
    voyageSummary,
  };
}
