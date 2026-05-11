import { useState, useCallback } from 'react';
import type { Port } from './types';
import { useRouteCalculation } from './hooks/useRouteCalculation';
import RouteForm from './components/search/RouteForm';
import MapView from './components/map/MapView';
import VoyagePlan from './components/voyage/VoyagePlan';

export default function App() {
  const { routeData, loading, error, calculate } = useRouteCalculation();
  const [origin, setOrigin] = useState<Port | null>(null);
  const [destination, setDestination] = useState<Port | null>(null);
  const [selectedWaypoint, setSelectedWaypoint] = useState<number | null>(null);

  const handleCalculate = useCallback(
    (orig: Port, dest: Port, speed?: number, fuel?: number) => {
      setOrigin(orig);
      setDestination(dest);
      setSelectedWaypoint(null);
      calculate(orig, dest, speed, fuel);
    },
    [calculate]
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="bg-slate-900/95 border-b border-slate-700/50 px-4 py-3 flex items-center gap-3 shrink-0 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg width="18" height="18" viewBox="0 0 64 64" fill="none">
              <path d="M32 12L38 28L32 52L26 28Z" fill="white" opacity="0.9" />
              <circle cx="32" cy="32" r="3" fill="white" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-100 leading-none">NaviAI</h1>
            <p className="text-[10px] text-slate-400 leading-tight">Maritime Route Optimizer</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Live Data
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex min-h-0">
        {/* Left sidebar */}
        <div className="w-[380px] shrink-0 bg-slate-900/80 border-r border-slate-700/50 overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Route Planning Section */}
            <div>
              <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-blue-400">
                  <circle cx="3" cy="3" r="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <circle cx="11" cy="11" r="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <path d="M5 3h4a2 2 0 012 2v4" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
                </svg>
                Route Planning
              </h2>
              <RouteForm onCalculate={handleCalculate} loading={loading} />
            </div>

            {/* Error display */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-xs text-red-400">
                {error}
              </div>
            )}

            {/* Voyage Plan */}
            {routeData && (
              <VoyagePlan
                data={routeData}
                selectedWaypoint={selectedWaypoint}
                onWaypointSelect={setSelectedWaypoint}
              />
            )}

            {/* Empty state */}
            {!routeData && !loading && (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800/80 flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-slate-600">
                    <path d="M14 4v20M4 14h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="14" cy="14" r="10" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
                  </svg>
                </div>
                <p className="text-sm text-slate-500 mb-1">No route planned</p>
                <p className="text-xs text-slate-600">Select origin and destination ports to calculate an optimal maritime route</p>
              </div>
            )}

            {/* Loading state */}
            {loading && (
              <div className="text-center py-8">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
                <p className="text-sm text-slate-400">Calculating optimal route...</p>
                <p className="text-xs text-slate-500 mt-1">Fetching weather, storms, and risk data</p>
              </div>
            )}
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapView
            routeData={routeData}
            origin={origin}
            destination={destination}
            selectedWaypoint={selectedWaypoint}
            onWaypointClick={setSelectedWaypoint}
          />
        </div>
      </div>
    </div>
  );
}
