import React, { useState } from 'react';
import {
  ArrowLeft,
  BatteryWarning,
  CheckCircle2,
  ChevronRight,
  Crosshair,
  FastForward,
  MapPin,
  Pause,
  Play,
  Radio,
  Search,
  X,
} from 'lucide-react';
import { Rescue, TacticalTeam, TacticalTeamStatus } from '../types';
import { ActiveOperationController } from '../hooks/useActiveOperationState';
import { Card, DangerButton, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { TeamBatteryPill } from '../components/TeamStatusSummaries';

interface ActiveTeamsScreenProps {
  rescue: Rescue;
  op: ActiveOperationController;
  onJumpToMap: () => void;
}

const STATUS_OPTIONS: TacticalTeamStatus[] = [
  'In progress',
  'Ready',
  'Holding',
  'Returning',
  'SOS / Assist',
];

export const ActiveTeamsScreen: React.FC<ActiveTeamsScreenProps> = ({
  rescue,
  op,
  onJumpToMap,
}) => {
  const [inspectingTeamId, setInspectingTeamId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'ACTIVE' | 'ALERTS'>('ALL');

  const inspectingTeam: TacticalTeam | undefined = inspectingTeamId
    ? op.tacticalTeams.find((t) => t.id === inspectingTeamId)
    : undefined;

  const filteredTeams = op.tacticalTeams.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.callsign.toLowerCase().includes(q) ||
      t.name.toLowerCase().includes(q) ||
      t.sector.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    const batt = t.batteryPct !== undefined ? t.batteryPct : t.endurancePct;
    if (filterMode === 'ACTIVE') return t.status === 'In progress' || t.status === 'Returning';
    if (filterMode === 'ALERTS') return batt < 20 || t.isDrifted || t.status === 'SOS / Assist';
    return true;
  });

  // LEVEL 2: FOCUSED UNIT COMMAND SCREEN
  if (inspectingTeam) {
    const battVal =
      inspectingTeam.batteryPct !== undefined
        ? inspectingTeam.batteryPct
        : inspectingTeam.endurancePct;
    const isBatteryCritical = battVal < 20;

    return (
      <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
        <StepHeader
          stepNumber="UNIT"
          stepTitle={`Team ${inspectingTeam.callsign}`}
          missionRef={rescue.mission_reference}
          onBack={() => setInspectingTeamId(null)}
          backLabel="All Teams"
        />

        <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
          {op.toastMessage && (
            <div className="bg-[#1C1C1E] text-white px-4 py-3 rounded-2xl text-sm font-medium flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-[#34C759] shrink-0" />
                <span>{op.toastMessage}</span>
              </span>
              <button
                type="button"
                onClick={() => op.setToastMessage(null)}
                className="min-h-[48px] px-4 rounded-xl bg-white/15 text-sm font-semibold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Unit Headline Summary */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#1C1C1E]">
                  {inspectingTeam.callsign} · {inspectingTeam.name}
                </h1>
                <p className="text-sm text-[#636366] mt-1">
                  {inspectingTeam.sector} · {inspectingTeam.personnel} personnel ·{' '}
                  {inspectingTeam.radioChannel}
                </p>
              </div>
              <TeamBatteryPill percentage={battVal} size="md" showLabel />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[#D1D1D6]">
              <div className="p-3.5 rounded-2xl bg-[#F2F2F7]">
                <span className="text-xs text-[#636366] block">OS Grid</span>
                <span className="font-mono font-bold text-base text-[#1C1C1E] tabular-nums">
                  {inspectingTeam.telematics?.osGridRef || 'SN 9907 2112'}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F2F2F7]">
                <span className="text-xs text-[#636366] block">Altitude</span>
                <span className="font-mono font-bold text-base text-[#1C1C1E] tabular-nums">
                  {inspectingTeam.telematics?.altitudeM || 610}m ASL
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F2F2F7] col-span-2 sm:col-span-1">
                <span className="text-xs text-[#636366] block">Movement</span>
                <span className="font-mono font-bold text-base text-[#1C1C1E] tabular-nums">
                  {inspectingTeam.speedKmh.toFixed(1)} km/h{' '}
                  {inspectingTeam.telematics?.headingCardinal || ''}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#3A3A3C] leading-relaxed">
              <strong>Current Task:</strong> {inspectingTeam.currentTask}
            </p>
          </Card>

          {/* Primary Glove-Sized Unit Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <PrimaryButton
              onClick={() => op.handlePingTeamRadio(inspectingTeam.id)}
              icon={<Radio size={20} />}
              className="w-full"
            >
              Radio Check
            </PrimaryButton>

            <SecondaryButton
              onClick={() => {
                op.setSelectedTeamId(inspectingTeam.id);
                op.setMapCenter(inspectingTeam.position);
                op.setIsDispatchingWaypoint(true);
                op.showToast(`Tap map to vector Team ${inspectingTeam.callsign}.`);
                onJumpToMap();
              }}
              icon={<Crosshair size={20} />}
              className="w-full"
            >
              Vector on Map
            </SecondaryButton>

            <SecondaryButton
              onClick={() => {
                op.setSelectedTeamId(inspectingTeam.id);
                op.setMapCenter(inspectingTeam.position);
                onJumpToMap();
              }}
              icon={<MapPin size={20} />}
              className="w-full"
            >
              Locate on Map
            </SecondaryButton>

            <DangerButton
              onClick={() => op.handleToggleSimulateBatteryDrain(inspectingTeam.id)}
              icon={<BatteryWarning size={20} />}
              className="w-full"
            >
              {isBatteryCritical ? 'Restore Battery (88%)' : 'Test Low Battery (<20%)'}
            </DangerButton>
          </div>

          {/* Glove-Sized Status Switcher */}
          <Card className="space-y-4">
            <h2 className="text-base font-bold text-[#1C1C1E]">Set Unit Status</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STATUS_OPTIONS.map((st) => {
                const isActive = inspectingTeam.status === st;
                const isSos = st === 'SOS / Assist';
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => op.handleUpdateTeamStatus(inspectingTeam.id, st)}
                    className={`min-h-[58px] px-5 py-3 rounded-2xl text-base font-semibold border transition-all active:scale-[0.98] cursor-pointer text-left flex items-center justify-between ${
                      isActive
                        ? isSos
                          ? 'bg-[#FF3B30] text-white border-[#D70015]'
                          : 'bg-[#007AFF] text-white border-[#0062CC]'
                        : isSos
                        ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FF3B30]/40 hover:bg-[#FEE2E2]'
                        : 'bg-[#F2F2F7] text-[#1C1C1E] border-[#D1D1D6] hover:bg-[#E5E5EA]'
                    }`}
                  >
                    <span>{st}</span>
                    {isActive && <CheckCircle2 size={20} />}
                  </button>
                );
              })}
            </div>
          </Card>

          <SecondaryButton
            onClick={() => setInspectingTeamId(null)}
            icon={<ArrowLeft size={20} />}
            className="w-full"
          >
            Back to Unit Roster
          </SecondaryButton>
        </div>
      </div>
    );
  }

  // LEVEL 1: CLEAN UNIT ROSTER SCREEN
  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="TEAMS"
        stepTitle="Unit Roster & Telemetry"
        missionRef={rescue.mission_reference}
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-4xl mx-auto w-full space-y-5">
        {op.toastMessage && (
          <div className="bg-[#1C1C1E] text-white px-4 py-3 rounded-2xl text-sm font-medium flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-[#34C759] shrink-0" />
              <span>{op.toastMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => op.setToastMessage(null)}
              className="min-h-[48px] px-4 rounded-xl bg-white/15 text-sm font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Live GPS Stream Controls (All 56px targets) */}
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#1C1C1E]">Field Units</h1>
              <p className="text-sm text-[#636366]">
                Tap any team for status commands, radio check, and map vectoring.
              </p>
            </div>
            <button
              type="button"
              onClick={() => op.setIsLiveTracking((prev) => !prev)}
              className={`min-h-[56px] px-5 rounded-2xl font-semibold text-base inline-flex items-center gap-2 border cursor-pointer transition-all active:scale-[0.98] ${
                op.isLiveTracking
                  ? 'bg-[#E8F8EE] text-[#15803D] border-[#34C759]/50'
                  : 'bg-[#FFF8E6] text-[#9A690B] border-[#FF9500]/50'
              }`}
            >
              {op.isLiveTracking ? <Pause size={18} /> : <Play size={18} />}
              <span>{op.isLiveTracking ? `GPS Live (${op.trackingSpeed}x)` : 'GPS Paused'}</span>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {([1, 2, 5] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => op.setTrackingSpeed(spd)}
                className={`min-h-[56px] rounded-2xl font-mono font-bold text-base border transition-all cursor-pointer tabular-nums ${
                  op.trackingSpeed === spd
                    ? 'bg-[#007AFF] text-white border-[#0062CC]'
                    : 'bg-[#F2F2F7] text-[#1C1C1E] border-[#D1D1D6] hover:bg-[#E5E5EA]'
                }`}
              >
                {spd}x
              </button>
            ))}
            <button
              type="button"
              onClick={op.handleStepPositionsOnce}
              className="min-h-[56px] rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E] border border-[#D1D1D6] font-semibold text-base inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FastForward size={18} />
              <span>+15s</span>
            </button>
          </div>
        </Card>

        {/* Search & Filter Controls */}
        <div className="space-y-3">
          <div className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search callsign or sector..."
              className="w-full pl-12 pr-14 rounded-2xl bg-white border border-[#D1D1D6] text-[#1C1C1E]"
            />
            <Search size={20} className="absolute left-4 top-4.5 text-[#636366] pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-0 top-0 min-h-[56px] min-w-[56px] flex items-center justify-center text-[#636366] hover:text-[#1C1C1E] cursor-pointer"
                aria-label="Clear search"
              >
                <X size={20} />
              </button>
            )}
          </div>

          <div className="hig-segmented-control" role="tablist" aria-label="Filter units">
            {(
              [
                { id: 'ALL', label: `All (${op.tacticalTeams.length})` },
                { id: 'ACTIVE', label: 'Moving' },
                {
                  id: 'ALERTS',
                  label:
                    op.criticalBatteryCount + op.driftedTeams.length > 0
                      ? `Alerts (${op.criticalBatteryCount + op.driftedTeams.length})`
                      : 'Alerts',
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filterMode === f.id}
                onClick={() => setFilterMode(f.id)}
                className={`hig-segment-btn ${filterMode === f.id ? 'active' : ''}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Large Glove-Friendly Unit Cards */}
        <div className="space-y-3">
          {filteredTeams.map((tm) => {
            const battVal = tm.batteryPct !== undefined ? tm.batteryPct : tm.endurancePct;
            const isCritical = battVal < 20 || tm.isDrifted || tm.status === 'SOS / Assist';

            return (
              <button
                key={tm.id}
                type="button"
                onClick={() => {
                  op.setSelectedTeamId(tm.id);
                  setInspectingTeamId(tm.id);
                }}
                className={`w-full min-h-[84px] p-5 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all active:scale-[0.99] cursor-pointer ${
                  isCritical
                    ? 'bg-[#FEF2F2] border-2 border-[#FF3B30] animate-battery-warning'
                    : 'bg-white border-[#D1D1D6] hover:border-[#007AFF]'
                }`}
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-lg font-bold text-[#1C1C1E]">{tm.callsign}</span>
                    <span className="text-sm font-medium text-[#636366]">· {tm.status}</span>
                    <TeamBatteryPill percentage={battVal} size="sm" showLabel={battVal < 20} />
                  </div>
                  <div className="text-sm text-[#3A3A3C] truncate">
                    {tm.sector} ·{' '}
                    <span className="font-mono tabular-nums">
                      {tm.telematics?.osGridRef || 'SN 9907 2112'}
                    </span>
                  </div>
                </div>

                <ChevronRight size={24} className="text-[#8E8E93] shrink-0" />
              </button>
            );
          })}

          {filteredTeams.length === 0 && (
            <Card className="text-center py-10 space-y-2">
              <p className="text-base font-semibold text-[#1C1C1E]">No matching units</p>
              <p className="text-sm text-[#636366]">Try switching filter to All.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
