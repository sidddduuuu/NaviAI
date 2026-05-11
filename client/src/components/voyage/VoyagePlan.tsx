import type { RouteResponse } from '../../types';
import WeatherTimeline from './WeatherTimeline';
import RiskAssessment from './RiskAssessment';
import StormWarnings from './StormWarnings';
import WaypointTable from './WaypointTable';

const riskColors: Record<string, string> = {
  low: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  moderate: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  high: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
  extreme: 'text-red-400 bg-red-400/10 border-red-400/30',
};

function formatDuration(hours: number): string {
  const days = Math.floor(hours / 24);
  const h = Math.round(hours % 24);
  if (days === 0) return `${h}h`;
  return `${days}d ${h}h`;
}

interface Props {
  data: RouteResponse;
  selectedWaypoint: number | null;
  onWaypointSelect: (index: number) => void;
}

export default function VoyagePlan({ data, selectedWaypoint, onWaypointSelect }: Props) {
  const s = data.voyageSummary;

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-800/40 border border-slate-700/50 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">Voyage Summary</h3>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${riskColors[s.riskLevel]}`}>
            {s.riskLevel.toUpperCase()} RISK
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-0.5">Distance</div>
            <div className="text-lg font-bold text-slate-100">{s.totalDistanceNm.toLocaleString()} <span className="text-xs text-slate-400 font-normal">nm</span></div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-0.5">Duration</div>
            <div className="text-lg font-bold text-slate-100">{formatDuration(s.estimatedDurationHours)}</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-0.5">Fuel Estimate</div>
            <div className="text-lg font-bold text-slate-100">{s.estimatedFuelTons.toLocaleString()} <span className="text-xs text-slate-400 font-normal">tons</span></div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-0.5">Risk Score</div>
            <div className="text-lg font-bold text-slate-100">{s.overallRiskScore}<span className="text-xs text-slate-400 font-normal">/100</span></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-0.5">Avg Wave Height</div>
            <div className="text-sm font-semibold text-slate-200">{s.averageWaveHeight}m</div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-0.5">Max Wave Height</div>
            <div className="text-sm font-semibold text-slate-200">{s.maxWaveHeight}m</div>
          </div>
        </div>
      </div>

      {/* Weather Timeline */}
      <WeatherTimeline
        weather={data.weather}
        selectedWaypoint={selectedWaypoint}
        onWaypointClick={onWaypointSelect}
      />

      {/* Storm Warnings */}
      {data.storms.length > 0 && <StormWarnings storms={data.storms} />}

      {/* Risk Assessment */}
      {(data.riskZones.length > 0 || s.mitigationRecommendations.length > 0) && (
        <RiskAssessment
          riskZones={data.riskZones}
          mitigations={s.mitigationRecommendations}
          riskLevel={s.riskLevel}
        />
      )}

      {/* Waypoint Table */}
      <WaypointTable
        waypoints={data.waypoints}
        weather={data.weather}
        selectedWaypoint={selectedWaypoint}
        onWaypointSelect={onWaypointSelect}
      />
    </div>
  );
}
