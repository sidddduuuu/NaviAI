import { Port } from '../types';

const seaPorts = require('sea-ports');

interface PortEntry {
  name: string;
  city: string;
  country: string;
  coordinates: [number, number];
  unlocs?: string[];
  alias?: string[];
}

const allPorts: Port[] = [];
const portMap = new Map<string, Port>();

// Build port list from sea-ports JSON
const portsData: Record<string, PortEntry> = seaPorts.JSON;
for (const [unloc, entry] of Object.entries(portsData)) {
  if (!entry.coordinates || entry.coordinates[0] === 0 && entry.coordinates[1] === 0) continue;
  const port: Port = {
    id: unloc,
    name: entry.name || unloc,
    city: entry.city || entry.name || '',
    country: entry.country || '',
    coordinates: entry.coordinates,
  };
  allPorts.push(port);
  portMap.set(unloc, port);
}

// Build search strings
const searchIndex = allPorts.map(p => ({
  port: p,
  searchStr: `${p.name} ${p.city} ${p.country} ${p.id}`.toLowerCase(),
}));

export function searchPorts(query: string, limit = 20): Port[] {
  if (!query || query.length < 2) return [];
  const q = query.toLowerCase().trim();

  const scored: { port: Port; score: number }[] = [];

  for (const { port, searchStr } of searchIndex) {
    if (!searchStr.includes(q)) continue;

    let score = 3; // includes match
    const nameLower = port.name.toLowerCase();
    if (nameLower === q) score = 0; // exact
    else if (nameLower.startsWith(q)) score = 1; // starts with
    else if (port.id.toLowerCase() === q) score = 0; // exact UNLOC match

    scored.push({ port, score });
  }

  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, limit).map(s => s.port);
}

export function getPortById(id: string): Port | undefined {
  return portMap.get(id.toUpperCase());
}

export function getPortCount(): number {
  return allPorts.length;
}
