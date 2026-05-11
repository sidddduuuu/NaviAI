import type { RiskZone, VoyageSummary } from '../../types';

const zoneColors: Record<string, string> = {
  piracy: 'text-red-400 bg-red-400/10 border-red-400/20',
  conflict: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  sanctions: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  environmental: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
};

interface Props {
  riskZones: RiskZone[];
  mitigations: string[];
  riskLevel: VoyageSummary['riskLevel'];
}

export default function RiskAssessment({ riskZones, mitigations }: Props) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-amber-400">
          <path d="M8 1.5L1 14h14L8 1.5z" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <circle cx="8" cy="11" r="0.5" fill="currentColor" />
          <path d="M8 6v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        Risk Assessment & Mitigation
      </h3>

      {riskZones.length > 0 && (
        <div className="space-y-2 mb-4">
          {riskZones.map((zone, i) => (
            <div key={i} className={`border rounded-lg p-3 ${zoneColors[zone.type]}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold">{zone.name}</span>
                <span className="text-[10px] uppercase font-bold opacity-70">{zone.type}</span>
              </div>
              <div className="text-xs opacity-80">Severity: {zone.severity}</div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Recommendations</h4>
        {mitigations.map((m, i) => (
          <div key={i} className="flex gap-2 text-xs text-slate-300 leading-relaxed">
            <span className="text-blue-400 mt-0.5 shrink-0">&#8226;</span>
            <span>{m}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
