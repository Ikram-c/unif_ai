import React, { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronRight,
  Compass,
  Plus,
} from 'lucide-react';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { Rescue } from '../types';

interface MissionsScreenProps {
  rescues: Rescue[];
  onOpenRescue: (id: string) => void;
  onNewIncident: () => void;
  onOpenAudit: (id: string) => void;
  onOpenEvidence?: () => void;
}

type MissionsSubView = 'ACTIVE' | 'ARCHIVED';

export const MissionsScreen: React.FC<MissionsScreenProps> = ({
  rescues,
  onOpenRescue,
  onNewIncident,
  onOpenAudit,
  onOpenEvidence,
}) => {
  const [activeSubView, setActiveSubView] = useState<MissionsSubView>('ACTIVE');

  const activeRescue = rescues.find((r) => r.status === 'ONGOING') || rescues[0];
  const completedRescues = rescues.filter((r) => r.status === 'COMPLETED');

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader stepNumber="01" stepTitle="Missions & Archive" />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1C1E] tracking-tight">Missions</h1>
            <p className="text-sm text-[#636366] mt-0.5">
              Offline workspace · 3-year local audit retention
            </p>
          </div>
          <PrimaryButton
            onClick={onNewIncident}
            icon={<Plus size={20} />}
            className="w-full sm:w-auto shrink-0"
          >
            New Incident
          </PrimaryButton>
        </div>

        {/* 56px Glove-Ready Segmented Control */}
        <div className="hig-segmented-control" role="tablist" aria-label="Mission filter">
          <button
            type="button"
            role="tab"
            aria-selected={activeSubView === 'ACTIVE'}
            onClick={() => setActiveSubView('ACTIVE')}
            className={`hig-segment-btn ${activeSubView === 'ACTIVE' ? 'active' : ''}`}
          >
            <Compass size={19} className={activeSubView === 'ACTIVE' ? 'text-[#007AFF]' : ''} />
            <span>Active</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubView === 'ARCHIVED'}
            onClick={() => setActiveSubView('ARCHIVED')}
            className={`hig-segment-btn ${activeSubView === 'ARCHIVED' ? 'active' : ''}`}
          >
            <Archive size={19} className={activeSubView === 'ARCHIVED' ? 'text-[#007AFF]' : ''} />
            <span>Archived ({completedRescues.length})</span>
          </button>
        </div>

        {activeSubView === 'ACTIVE' && activeRescue && (
          <Card className="space-y-5">
            <div className="space-y-1.5">
              <div className="text-sm font-mono font-bold text-[#15803D] tabular-nums">
                {activeRescue.mission_reference} · In Progress
              </div>
              <h2 className="text-xl font-bold text-[#1C1C1E]">
                {activeRescue.mission_name}
              </h2>
              <p className="text-sm text-[#636366]">
                {activeRescue.location_label} · Commander {activeRescue.commander_reference}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#D1D1D6]">
              <div className="p-4 rounded-2xl bg-[#F2F2F7]">
                <span className="text-xs text-[#636366] block">Last Known Point</span>
                <span className="font-mono font-bold text-sm text-[#1C1C1E] tabular-nums">
                  {activeRescue.last_known_location.lat.toFixed(4)}°N,{' '}
                  {Math.abs(activeRescue.last_known_location.lon).toFixed(4)}°W
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-[#F2F2F7]">
                <span className="text-xs text-[#636366] block">Deployed Units</span>
                <span className="font-bold text-sm text-[#1C1C1E]">
                  6 Active · 3h elapsed
                </span>
              </div>
            </div>

            {activeRescue.evidence_candidates && activeRescue.evidence_candidates.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenEvidence && onOpenEvidence()}
                className="w-full min-h-[60px] p-4 rounded-2xl bg-[#FFF8E6] border border-[#FF9500]/50 text-left flex items-center justify-between gap-3 hover:bg-[#FEF3C7] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AlertTriangle size={20} className="text-[#D97706] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1C1C1E]">
                      1 Unverified UAV Candidate
                    </div>
                    <div className="text-xs text-[#78350F] truncate">
                      {activeRescue.evidence_candidates[0].id} · Tap to review
                    </div>
                  </div>
                </div>
                <ChevronRight size={22} className="text-[#9A690B] shrink-0" />
              </button>
            )}

            <PrimaryButton
              size="lg"
              onClick={() => onOpenRescue(activeRescue.id)}
              icon={<Compass size={22} />}
              className="w-full"
            >
              Open Active Operation
            </PrimaryButton>
          </Card>
        )}

        {activeSubView === 'ARCHIVED' && (
          <div className="space-y-3">
            {completedRescues.map((rescue) => (
              <button
                key={rescue.id}
                type="button"
                onClick={() => onOpenAudit(rescue.id)}
                className="w-full min-h-[84px] p-5 rounded-2xl bg-white border border-[#D1D1D6] hover:border-[#007AFF] text-left flex items-center justify-between gap-4 transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#E8F8EE] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={22} />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="font-mono text-xs font-bold text-[#007AFF] tabular-nums">
                      {rescue.mission_reference} · Sealed Audit
                    </div>
                    <div className="text-base font-bold text-[#1C1C1E] truncate">
                      {rescue.mission_name}
                    </div>
                    <div className="text-sm text-[#636366] truncate">
                      {rescue.closure?.outcome || 'Completed'} · Cmdr {rescue.commander_reference}
                    </div>
                  </div>
                </div>
                <ChevronRight size={22} className="text-[#8E8E93] shrink-0" />
              </button>
            ))}

            {completedRescues.length === 0 && (
              <Card className="text-center py-10 space-y-2">
                <p className="text-base font-semibold text-[#1C1C1E]">No archived missions yet</p>
                <SecondaryButton onClick={() => setActiveSubView('ACTIVE')}>
                  View Active Incident
                </SecondaryButton>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
