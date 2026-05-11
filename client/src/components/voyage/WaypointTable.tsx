import type { Waypoint, WaypointWeather } from '../../types';

const severityDot: Record<string, string> = {
  calm: 'bg-emerald-400',
  moderate: 'bg-amber-400',
  rough: 'bg-orange-400',
  severe: 'bg-red-400',
};

interface Props {
  waypoints: Waypoint[];
  weather: WaypointWeather[];
  selectedWaypoint: number | null;
  onWaypointSelect: (index: number) => void;
}

export default function WaypointTable({ waypoints, weather, selectedWaypoint, onWaypointSelect }: Props) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3">
        Waypoints ({waypoints.length})
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-slate-400 border-b border-slate-700/50">
              <th className="text-left py-2 px-1 font-medium">#</th>
              <th className="text-left py-2 px-1 font-medium">Position</th>
              <th className="text-right py-2 px-1 font-medium">Dist (nm)</th>
              <th className="text-right py-2 px-1 font-medium">Waves</th>
              <th className="text-left py-2 px-1 font-medium">Sea</th>
              <th className="text-left py-2 px-1 font-medium">ETA</th>
            </tr>
          </thead>
          <tbody>
            {waypoints.map((wp, i) => {
              const w = weather[i];
              const isSelected = selectedWaypoint === i;

              return (
                <tr
                  key={i}
                  onClick={() => onWaypointSelect(i)}
                  className={`border-b border-slate-700/30 cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-500/10' : 'hover:bg-slate-700/30'
                  }`}
                >
                  <td className="py-1.5 px-1 text-slate-400">{i + 1}</td>
                  <td className="py-1.5 px-1 text-slate-300 font-mono text-[10px]">
                    {wp.coordinates[1].toFixed(2)}, {wp.coordinates[0].toFixed(2)}
                  </td>
                  <td className="py-1.5 px-1 text-right text-slate-300">{wp.distanceFromStartNm.toLocaleString()}</td>
                  <td className="py-1.5 px-1 text-right text-slate-300">{w?.waveHeight.toFixed(1)}m</td>
                  <td className="py-1.5 px-1">
                    {w && (
                      <div className="flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${severityDot[w.severity]}`} />
                        <span className="text-slate-400 capitalize">{w.severity}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-1.5 px-1 text-slate-400 text-[10px]">
                    {new Date(wp.estimatedArrival).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
                    {new Date(wp.estimatedArrival).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
