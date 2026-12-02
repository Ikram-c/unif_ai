import React, { useState } from 'react';
import {
  AlertTriangle,
  Users,
  Mountain,
  Wrench,
  X,
  TrendingUp,
} from 'lucide-react';
import { CellCausalityReport, SearchCell } from '../types';
import { SecondaryButton } from './Common';

interface CellCausalityInspectorProps {
  cell: SearchCell;
  report: CellCausalityReport;
  onClose: () => void;
  onAssignTeam?: (teamCallsign: string, cellId: string) => void;
  className?: string;
}

export const CellCausalityInspector: React.FC<CellCausalityInspectorProps> = ({
  cell,
  report,
  onClose,
  onAssignTeam,
  className = '',
}) => {
  const [tab, setTab] = useState<'SUMMARY' | 'TEAMS' | 'EQUIPMENT'>('SUMMARY');

  const getViabilityText = (level: string) => {
    switch (level) {
      case 'VIABLE':
        return 'text-[#15803D]';
      case 'DEGRADED':
      case 'RESTRICTED':
        return 'text-[#9A690B]';
      case 'BLOCKED':
        return 'text-[#B91C1C]';
      default:
        return 'text-[#3A3A3C]';
    }
  };

  return (
    <div className={`tactical-card rounded-2xl p-5 sm:p-6 space-y-5 ${className}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#D1D1D6] pb-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 hig-app-icon bg-[#007AFF] text-white flex items-center justify-center shrink-0">
            <Mountain size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-bold text-lg text-[#1C1C1E]">
                Hex {report.cell_id}
              </span>
              <span className={`text-sm font-bold ${getViabilityText(report.viability)}`}>
                · {report.viability} ({report.overall_score}%)
              </span>
            </div>
            <p className="text-xs text-[#636366] font-mono tabular-nums mt-0.5">
              {cell.centre.lat.toFixed(4)}°N, {Math.abs(cell.centre.lon).toFixed(4)}°W ·{' '}
              {cell.area_km2.toFixed(2)} km²
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[56px] min-w-[56px] inline-flex items-center justify-center rounded-2xl bg-[#F2F2F7] text-[#1C1C1E] hover:bg-[#E5E5EA] transition-colors cursor-pointer shrink-0"
          aria-label="Close sector inspector"
        >
          <X size={22} />
        </button>
      </div>

      {/* Focused 3-Tab Switcher so inspector stays calm */}
      <div className="hig-segmented-control" role="tablist" aria-label="Sector Inspector Views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'SUMMARY'}
          onClick={() => setTab('SUMMARY')}
          className={`hig-segment-btn ${tab === 'SUMMARY' ? 'active' : ''}`}
        >
          Terrain
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'TEAMS'}
          onClick={() => setTab('TEAMS')}
          className={`hig-segment-btn ${tab === 'TEAMS' ? 'active' : ''}`}
        >
          Teams
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'EQUIPMENT'}
          onClick={() => setTab('EQUIPMENT')}
          className={`hig-segment-btn ${tab === 'EQUIPMENT' ? 'active' : ''}`}
        >
          Gear
        </button>
      </div>

      {tab === 'SUMMARY' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-[#F2F2F7] rounded-2xl">
              <span className="text-xs text-[#636366] block">Elevation</span>
              <span className="font-bold text-[#1C1C1E] font-mono text-base tabular-nums">
                {report.terrain.elevation_m} m ASL
              </span>
            </div>
            <div className="p-4 bg-[#F2F2F7] rounded-2xl">
              <span className="text-xs text-[#636366] block">Slope</span>
              <span className="font-bold text-[#1C1C1E] font-mono text-base tabular-nums">
                {report.terrain.slope_deg}° ({report.terrain.slope_category})
              </span>
            </div>
            <div className="p-4 bg-[#F2F2F7] rounded-2xl">
              <span className="text-xs text-[#636366] block">Substrate</span>
              <span className="font-bold text-[#1C1C1E] text-base">
                {report.terrain.substrate}
              </span>
            </div>
            <div className="p-4 bg-[#F2F2F7] rounded-2xl">
              <span className="text-xs text-[#636366] block">Exposure</span>
              <span
                className={`font-bold text-base ${
                  report.terrain.exposure_level === 'EXTREME'
                    ? 'text-[#B91C1C]'
                    : 'text-[#1C1C1E]'
                }`}
              >
                {report.terrain.exposure_level}
              </span>
            </div>
          </div>

          {report.terrain.hazard_tags.length > 0 && (
            <div className="bg-[#FFF8E6] border border-[#FF9500]/40 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-sm text-[#1C1C1E]">
                <AlertTriangle size={18} className="text-[#D97706] shrink-0" />
                <span>Detected Hazards</span>
              </div>
              <p className="text-sm text-[#78350F]">{report.terrain.hazard_tags.join(' · ')}</p>
            </div>
          )}

          <div className="p-4 bg-[#E8F2FF] rounded-2xl space-y-1">
            <span className="text-xs font-bold text-[#0062CC] flex items-center gap-1.5">
              <TrendingUp size={16} />
              <span>Recommended Approach</span>
            </span>
            <p className="text-sm font-semibold text-[#1C1C1E] leading-relaxed">
              {report.primary_recommendation}
            </p>
          </div>
        </div>
      )}

      {tab === 'TEAMS' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-[#1C1C1E] flex items-center gap-2">
              <Users size={18} className="text-[#007AFF]" />
              <span>Team Feasibility</span>
            </span>
            <span className="font-mono text-[#636366] tabular-nums">
              {report.team_assessments.filter((t) => t.viable).length}/
              {report.team_assessments.length} viable
            </span>
          </div>

          <div className="space-y-3">
            {report.team_assessments.map((team) => (
              <div
                key={team.team_id}
                className="p-4 rounded-2xl bg-[#F2F2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-base text-[#1C1C1E]">
                      Team {team.callsign}
                    </span>
                    <span className={`text-sm font-bold ${getViabilityText(team.status)}`}>
                      · {team.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#3A3A3C] leading-snug">{team.reason}</p>
                  {team.viable && (
                    <div className="text-xs font-mono text-[#636366] tabular-nums">
                      {team.speed_kmh} km/h · {team.pod_pct}% POD
                    </div>
                  )}
                </div>

                {onAssignTeam && team.viable && (
                  <button
                    type="button"
                    onClick={() => onAssignTeam(team.callsign, report.cell_id)}
                    className="min-h-[56px] px-5 py-3 rounded-2xl bg-[#007AFF] hover:bg-[#0062CC] text-white font-semibold text-base shrink-0 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Task Here
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'EQUIPMENT' && (
        <div className="space-y-3">
          <span className="text-sm font-bold text-[#1C1C1E] flex items-center gap-2">
            <Wrench size={18} className="text-[#007AFF]" />
            <span>Equipment Suitability</span>
          </span>
          <div className="space-y-2.5">
            {report.equipment_assessments.map((eq) => (
              <div
                key={eq.equipment}
                className="p-4 rounded-2xl bg-[#F2F2F7] space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-base text-[#1C1C1E]">{eq.equipment}</span>
                  <span
                    className={`text-sm font-bold ${
                      eq.status === 'OPTIMAL'
                        ? 'text-[#15803D]'
                        : eq.status === 'DEGRADED'
                        ? 'text-[#9A690B]'
                        : eq.status === 'PROHIBITED'
                        ? 'text-[#B91C1C]'
                        : 'text-[#3A3A3C]'
                    }`}
                  >
                    {eq.status}
                  </span>
                </div>
                <p className="text-sm text-[#3A3A3C] leading-snug">{eq.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[#D1D1D6]">
        <SecondaryButton onClick={onClose} className="w-full">
          Done
        </SecondaryButton>
      </div>
    </div>
  );
};
