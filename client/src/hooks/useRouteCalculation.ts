import { useState } from 'react';
import type { Port, RouteResponse } from '../types';
import { calculateRoute } from '../api/client';

export function useRouteCalculation() {
  const [routeData, setRouteData] = useState<RouteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = async (
    origin: Port,
    destination: Port,
    vesselSpeedKnots?: number,
    vesselFuelTonsPerDay?: number
  ) => {
    setLoading(true);
    setError(null);
    try {
      const data = await calculateRoute({
        origin,
        destination,
        vesselSpeedKnots,
        vesselFuelTonsPerDay,
      });
      setRouteData(data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Route calculation failed');
      setRouteData(null);
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setRouteData(null);
    setError(null);
  };

  return { routeData, loading, error, calculate, clear };
}
