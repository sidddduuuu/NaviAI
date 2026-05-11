import axios from 'axios';
import type { Port, RouteRequest, RouteResponse } from '../types';

const api = axios.create({ baseURL: '/api' });

export async function searchPorts(query: string): Promise<Port[]> {
  if (!query || query.length < 2) return [];
  const resp = await api.get('/ports', { params: { q: query, limit: 10 } });
  return resp.data.ports;
}

export async function calculateRoute(req: RouteRequest): Promise<RouteResponse> {
  const resp = await api.post('/route', req);
  return resp.data;
}

export async function fetchStorms() {
  const resp = await api.get('/storms');
  return resp.data;
}
