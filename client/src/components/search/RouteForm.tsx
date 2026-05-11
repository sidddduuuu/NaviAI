import { useState } from 'react';
import type { Port } from '../../types';
import PortSearch from './PortSearch';

interface Props {
  onCalculate: (origin: Port, destination: Port, speed?: number, fuel?: number) => void;
  loading: boolean;
}

export default function RouteForm({ onCalculate, loading }: Props) {
  const [origin, setOrigin] = useState<Port | null>(null);
  const [destination, setDestination] = useState<Port | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [speed, setSpeed] = useState(14);
  const [fuel, setFuel] = useState(35);

  const handleSwap = () => {
    const tmp = origin;
    setOrigin(destination);
    setDestination(tmp);
  };

  const handleSubmit = () => {
    if (!origin || !destination) return;
    onCalculate(origin, destination, speed, fuel);
  };

  return (
    <div className="space-y-3">
      <PortSearch label="Origin Port" value={origin} onChange={setOrigin} accentColor="green" />

      <div className="flex justify-center">
        <button
          onClick={handleSwap}
          className="p-1.5 rounded-full bg-slate-700/50 hover:bg-slate-600/50 text-slate-400 hover:text-slate-200 transition-all"
          title="Swap ports"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4 2v12M4 14l-3-3M4 14l3-3M12 14V2M12 2l-3 3M12 2l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <PortSearch label="Destination Port" value={destination} onChange={setDestination} accentColor="blue" />

      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="text-xs text-slate-400 hover:text-slate-300 flex items-center gap-1 transition-colors"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" className={`transition-transform ${showAdvanced ? 'rotate-90' : ''}`}>
          <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        Vessel Parameters
      </button>

      {showAdvanced && (
        <div className="grid grid-cols-2 gap-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Speed (knots)</label>
            <input
              type="number"
              value={speed}
              onChange={e => setSpeed(Number(e.target.value))}
              className="w-full bg-slate-900/50 border border-slate-600 rounded px-2 py-1.5 text-sm text-slate-200 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Fuel (tons/day)</label>
            <input
              type="number"
              value={fuel}
              onChange={e => setFuel(Number(e.target.value))}
              className="w-full bg-slate-900/50 border border-slate-600 rounded px-2 py-1.5 text-sm text-slate-200 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!origin || !destination || loading}
        className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-500 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 disabled:shadow-none"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Calculating Route...
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 9h14M16 9l-4-4M16 9l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Calculate Optimal Route
          </>
        )}
      </button>
    </div>
  );
}
