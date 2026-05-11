import axios from 'axios';
import { Waypoint, WaypointWeather } from '../types';

const MARINE_API = 'https://marine-api.open-meteo.com/v1/marine';

function classifySeverity(waveHeight: number): WaypointWeather['severity'] {
  if (waveHeight < 1.0) return 'calm';
  if (waveHeight < 2.5) return 'moderate';
  if (waveHeight < 4.0) return 'rough';
  return 'severe';
}

export async function fetchWeatherForWaypoints(
  waypoints: Waypoint[]
): Promise<WaypointWeather[]> {
  if (waypoints.length === 0) return [];

  // Open-Meteo supports batching multiple coordinates
  const lats = waypoints.map(w => w.coordinates[1]).join(',');
  const lngs = waypoints.map(w => w.coordinates[0]).join(',');

  try {
    const resp = await axios.get(MARINE_API, {
      params: {
        latitude: lats,
        longitude: lngs,
        hourly: [
          'wave_height',
          'wave_direction',
          'wave_period',
          'wind_wave_height',
          'swell_wave_height',
          'ocean_current_velocity',
          'ocean_current_direction',
        ].join(','),
        forecast_days: 7,
      },
      timeout: 15000,
    });

    const data = resp.data;

    // Handle single vs multiple location responses
    // Multiple locations return an array, single returns an object
    const locations = Array.isArray(data) ? data : [data];

    return waypoints.map((wp, idx) => {
      const loc = locations[idx] || locations[0];
      const hourly = loc?.hourly;

      // Pick the forecast hour closest to waypoint ETA
      let hourIndex = 0;
      if (hourly?.time) {
        const etaTime = new Date(wp.estimatedArrival).getTime();
        let minDiff = Infinity;
        for (let h = 0; h < hourly.time.length; h++) {
          const diff = Math.abs(new Date(hourly.time[h]).getTime() - etaTime);
          if (diff < minDiff) {
            minDiff = diff;
            hourIndex = h;
          }
        }
      }

      const waveHeight = hourly?.wave_height?.[hourIndex] ?? 1.0;
      const waveDirection = hourly?.wave_direction?.[hourIndex] ?? 0;
      const wavePeriod = hourly?.wave_period?.[hourIndex] ?? 6;
      const windWaveHeight = hourly?.wind_wave_height?.[hourIndex] ?? 0.5;
      const swellWaveHeight = hourly?.swell_wave_height?.[hourIndex] ?? 0.5;
      const currentVelocity = hourly?.ocean_current_velocity?.[hourIndex] ?? 0;
      const currentDirection = hourly?.ocean_current_direction?.[hourIndex] ?? 0;

      return {
        waypointIndex: wp.index,
        coordinates: wp.coordinates,
        waveHeight,
        waveDirection,
        wavePeriod,
        windWaveHeight,
        swellWaveHeight,
        oceanCurrentVelocity: currentVelocity,
        oceanCurrentDirection: currentDirection,
        seaSurfaceTemp: 25, // Not always available in marine API
        severity: classifySeverity(waveHeight),
      };
    });
  } catch (err: any) {
    console.error('Weather API error:', err.message);
    // Return default calm weather if API fails
    return waypoints.map(wp => ({
      waypointIndex: wp.index,
      coordinates: wp.coordinates,
      waveHeight: 1.0,
      waveDirection: 0,
      wavePeriod: 6,
      windWaveHeight: 0.5,
      swellWaveHeight: 0.5,
      oceanCurrentVelocity: 0,
      oceanCurrentDirection: 0,
      seaSurfaceTemp: 25,
      severity: 'moderate' as const,
    }));
  }
}
