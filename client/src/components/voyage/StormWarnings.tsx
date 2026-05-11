import type { StormAlert } from '../../types';

const threatStyles: Record<string, string> = {
  low: 'border-slate-600 bg-slate-800/50',
  medium: 'border-amber-500/40 bg-amber-500/5',
  high: 'border-orange-500/40 bg-orange-500/5',
  critical: 'border-red-500/40 bg-red-500/5',
};

const threatBadge: Record<string, string> = {
  low: 'text-slate-400 bg-slate-700',
  medium: 'text-amber-400 bg-amber-400/10',
  high: 'text-orange-400 bg-orange-400/10',
  critical: 'text-red-400 bg-red-400/10',
};

interface Props {
  storms: StormAlert[];
}

export default function StormWarnings({ storms }: Props) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-red-400">
          <path d="M8 1l7 13H1L8 1z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
          <path d="M8 6v3M8 11v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        Storm Alerts ({storms.length})
      </h3>

      <div className="space-y-2">
        {storms.map((storm, i) => (
          <div key={i} className={`border rounded-lg p-3 ${threatStyles[storm.threatLevel]}`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-slate-200">{storm.name}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${threatBadge[storm.threatLevel]}`}>
                {storm.threatLevel}
              </span>
            </div>
            <div className="text-xs text-slate-400 space-y-0.5">
              <div>Category: {storm.category} | Wind: {storm.windSpeed} kts</div>
              <div>Distance from route: <span className="text-slate-300 font-medium">{storm.distanceFromRouteNm} nm</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
