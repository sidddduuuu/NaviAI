import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { RouteResponse, Port } from '../../types';

// Fix default marker icon
const defaultIcon = L.divIcon({
  className: '',
  html: `<div style="width:12px;height:12px;border-radius:50%;background:#3b82f6;border:2px solid #fff;box-shadow:0 0 6px rgba(59,130,246,0.5)"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

function portIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;flex-direction:column;align-items:center">
      <div style="width:16px;height:16px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 0 10px ${color}80"></div>
    </div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const severityColors: Record<string, string> = {
  calm: '#10b981',
  moderate: '#f59e0b',
  rough: '#f97316',
  severe: '#ef4444',
};

function FitBounds({ route }: { route: RouteResponse | null }) {
  const map = useMap();
  useEffect(() => {
    if (!route) return;
    const coords = route.route.geometry.coordinates.map(
      (c: [number, number]) => [c[1], c[0]] as [number, number]
    );
    if (coords.length > 0) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 6 });
    }
  }, [route, map]);
  return null;
}

interface Props {
  routeData: RouteResponse | null;
  origin: Port | null;
  destination: Port | null;
  selectedWaypoint: number | null;
  onWaypointClick: (index: number) => void;
}

export default function MapView({ routeData, origin, destination, selectedWaypoint, onWaypointClick }: Props) {
  return (
    <MapContainer
      center={[20, 40]}
      zoom={2}
      className="w-full h-full"
      zoomControl={true}
      attributionControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://carto.com">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      <FitBounds route={routeData} />

      {/* Risk zone polygons */}
      {routeData?.riskZones.map((zone, i) => (
        <Polygon
          key={`zone-${i}`}
          positions={zone.polygon.coordinates[0].map((c: any) => [c[1], c[0]])}
          pathOptions={{
            color: zone.type === 'piracy' ? '#ef4444' : '#f97316',
            fillColor: zone.type === 'piracy' ? '#ef4444' : '#f97316',
            fillOpacity: 0.1,
            weight: 1.5,
            dashArray: '5,5',
          }}
        >
          <Popup>
            <div className="text-sm">
              <strong>{zone.name}</strong><br />
              Type: {zone.type} | Severity: {zone.severity}
            </div>
          </Popup>
        </Polygon>
      ))}

      {/* Route polyline */}
      {routeData && (
        <Polyline
          positions={routeData.route.geometry.coordinates.map(
            (c: [number, number]) => [c[1], c[0]] as [number, number]
          )}
          pathOptions={{
            color: '#3b82f6',
            weight: 3,
            opacity: 0.8,
          }}
        />
      )}

      {/* Route glow effect */}
      {routeData && (
        <Polyline
          positions={routeData.route.geometry.coordinates.map(
            (c: [number, number]) => [c[1], c[0]] as [number, number]
          )}
          pathOptions={{
            color: '#60a5fa',
            weight: 8,
            opacity: 0.15,
          }}
        />
      )}

      {/* Waypoint markers */}
      {routeData?.weather.map((wp, i) => (
        <CircleMarker
          key={`wp-${i}`}
          center={[wp.coordinates[1], wp.coordinates[0]]}
          radius={selectedWaypoint === i ? 8 : 5}
          pathOptions={{
            color: selectedWaypoint === i ? '#fff' : severityColors[wp.severity] || '#3b82f6',
            fillColor: severityColors[wp.severity] || '#3b82f6',
            fillOpacity: 0.9,
            weight: selectedWaypoint === i ? 2 : 1,
          }}
          eventHandlers={{
            click: () => onWaypointClick(i),
          }}
        >
          <Popup>
            <div style={{ color: '#1e293b', fontSize: '12px' }}>
              <strong>Waypoint {i + 1}</strong><br />
              Wave Height: {wp.waveHeight.toFixed(1)}m<br />
              Condition: {wp.severity}<br />
              Current: {wp.oceanCurrentVelocity.toFixed(1)} m/s
            </div>
          </Popup>
        </CircleMarker>
      ))}

      {/* Storm markers */}
      {routeData?.storms.map((storm, i) => (
        <CircleMarker
          key={`storm-${i}`}
          center={[storm.coordinates[1], storm.coordinates[0]]}
          radius={12}
          pathOptions={{
            color: '#ef4444',
            fillColor: '#ef4444',
            fillOpacity: 0.3,
            weight: 2,
            dashArray: '3,3',
          }}
        >
          <Popup>
            <div style={{ color: '#1e293b', fontSize: '12px' }}>
              <strong>{storm.name}</strong><br />
              Category: {storm.category}<br />
              Wind: {storm.windSpeed} kts<br />
              Distance from route: {storm.distanceFromRouteNm} nm
            </div>
          </Popup>
        </CircleMarker>
      ))}

      {/* Origin marker */}
      {origin && (
        <Marker
          position={[origin.coordinates[1], origin.coordinates[0]]}
          icon={portIcon('#10b981')}
        >
          <Popup>
            <div style={{ color: '#1e293b', fontSize: '12px' }}>
              <strong>Origin: {origin.name}</strong><br />
              {origin.country} ({origin.id})
            </div>
          </Popup>
        </Marker>
      )}

      {/* Destination marker */}
      {destination && (
        <Marker
          position={[destination.coordinates[1], destination.coordinates[0]]}
          icon={portIcon('#3b82f6')}
        >
          <Popup>
            <div style={{ color: '#1e293b', fontSize: '12px' }}>
              <strong>Destination: {destination.name}</strong><br />
              {destination.country} ({destination.id})
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
