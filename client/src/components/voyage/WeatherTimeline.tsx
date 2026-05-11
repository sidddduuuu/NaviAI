import type { WaypointWeather } from '../../types';

const severityColors: Record<string, string> = {
  calm: '#10b981',
  moderate: '#f59e0b',
  rough: '#f97316',
  severe: '#ef4444',
};

interface Props {
  weather: WaypointWeather[];
  selectedWaypoint: number | null;
  onWaypointClick: (index: number) => void;
}

export default function WeatherTimeline({ weather, selectedWaypoint, onWaypointClick }: Props) {
  const maxWave = Math.max(...weather.map(w => w.waveHeight), 1);

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3">
        Sea Conditions Along Route
      </h3>

      <div className="flex items-end gap-0.5" style={{ height: '96px' }}>
        {weather.map((wp, i) => {
          const heightPx = Math.max((wp.waveHeight / maxWave) * 96, 6);
          const isSelected = selectedWaypoint === i;

          return (
            <button
              key={i}
              onClick={() => onWaypointClick(i)}
              className="flex-1 relative group flex items-end"
              style={{ height: '96px' }}
              title={`WP ${i + 1}: ${wp.waveHeight.toFixed(1)}m (${wp.severity})`}
            >
              <div
                className="w-full rounded-t transition-all duration-200"
                style={{
                  height: `${heightPx}px`,
                  backgroundColor: severityColors[wp.severity],
                  opacity: isSelected ? 1 : 0.7,
                  boxShadow: isSelected ? `0 0 8px ${severityColors[wp.severity]}` : 'none',
                  outline: isSelected ? '2px solid #fff' : 'none',
                  outlineOffset: '-1px',
                }}
              />
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {wp.waveHeight.toFixed(1)}m
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex justify-between mt-2 text-[10px] text-slate-500">
        <span>Departure</span>
        <span>Arrival</span>
      </div>

      <div className="flex gap-3 mt-3 text-[10px]">
        {(['calm', 'moderate', 'rough', 'severe'] as const).map(sev => (
          <div key={sev} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: severityColors[sev] }} />
            <span className="text-slate-400 capitalize">{sev}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
