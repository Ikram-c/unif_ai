import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  PlusCircle,
} from 'lucide-react';
import { Rescue } from '../types';
import { ActiveOperationController } from '../hooks/useActiveOperationState';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { ProximityAlertIndicator } from '../components/ProximityAlertIndicator';

interface ActiveLogScreenProps {
  rescue: Rescue;
  op: ActiveOperationController;
  onLogObservation: () => void;
  onOpenEvidence: () => void;
  onOpenCloseout: () => void;
}

export const ActiveLogScreen: React.FC<ActiveLogScreenProps> = ({
  rescue,
  op,
  onLogObservation,
  onOpenEvidence,
  onOpenCloseout,
}) => {
  const [subView, setSubView] = useState<'ALERTS' | 'FEED'>('ALERTS');
  const candidate = rescue.evidence_candidates?.[0];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="LOG"
        stepTitle="Safety, Radio Log & Actions"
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

        {/* Primary Glove-Sized Observation Button */}
        <PrimaryButton
          size="lg"
          onClick={onLogObservation}
          icon={<PlusCircle size={22} />}
          className="w-full"
        >
          Log Field Observation
        </PrimaryButton>

        {/* 2-View Segmented Switcher */}
        <div className="hig-segmented-control" role="tablist" aria-label="Field log sections">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'ALERTS'}
            onClick={() => setSubView('ALERTS')}
            className={`hig-segment-btn ${subView === 'ALERTS' ? 'active' : ''}`}
          >
            Alerts &amp; Mission
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'FEED'}
            onClick={() => setSubView('FEED')}
            className={`hig-segment-btn ${subView === 'FEED' ? 'active' : ''}`}
          >
            Live Feed ({op.liveEvents.length})
          </button>
        </div>

        {subView === 'ALERTS' && (
          <div className="space-y-5">
            {/* Boundary Drift / Proximity Alerts */}
            <ProximityAlertIndicator
              driftedTeams={op.driftedTeams}
              onRevectorTeam={op.handleRevectorTeam}
              onExpandSector={op.handleExpandSector}
              onSimulateDriftToggle={op.handleSimulateDriftToggle}
              isSimulatingDrift={op.isSimulatingDrift}
            />

            {/* Pending Evidence Candidate */}
            {candidate && (
              <Card className="bg-[#FFF8E6] border-[#FF9500]/50 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 hig-app-icon bg-[#FF9500] text-white flex items-center justify-center shrink-0">
                    <Camera size={22} />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-[#1C1C1E]">
                      Evidence Candidate {candidate.id}
                    </h2>
                    <p className="text-sm text-[#78350F] font-mono tabular-nums">
                      {candidate.platform_id} · Frame {candidate.frame_ref} ·{' '}
                      {candidate.distance_from_lkp_km} km {candidate.bearing_from_lkp}
                    </p>
                    <p className="text-sm text-[#3A3A3C]">{candidate.description}</p>
                  </div>
                </div>
                <PrimaryButton onClick={onOpenEvidence} icon={<Camera size={20} />} className="w-full">
                  Review Evidence Candidate
                </PrimaryButton>
              </Card>
            )}

            {/* Mission Closeout & Audit Export */}
            <Card className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#1C1C1E]">Audit &amp; Mission Closeout</h2>
                <p className="text-sm text-[#636366] mt-0.5">
                  Commander {rescue.commander_reference} · 2 C.F.R. § 200.334 retention active
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SecondaryButton
                  onClick={op.handleExportAuditLog}
                  icon={<Download size={20} />}
                  className="w-full"
                >
                  Export JSON Log
                </SecondaryButton>
                <PrimaryButton
                  onClick={onOpenCloseout}
                  icon={<FileCheck size={20} />}
                  className="w-full"
                >
                  Close Mission &amp; Seal
                </PrimaryButton>
              </div>
            </Card>
          </div>
        )}

        {subView === 'FEED' && (
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#D1D1D6] pb-3">
              <h2 className="text-lg font-bold text-[#1C1C1E] flex items-center gap-2">
                <Clock size={20} className="text-[#007AFF]" />
                <span>Chronological Activity Feed</span>
              </h2>
              <span className="text-sm font-mono text-[#636366]">UTC</span>
            </div>

            <div className="divide-y divide-[#D1D1D6]">
              {op.liveEvents.map((ev) => (
                <div key={ev.id} className="py-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-base text-[#1C1C1E]">
                      {ev.callsign} · {ev.eventType.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-xs text-[#636366] tabular-nums shrink-0">
                      {ev.timestampUtc}
                    </span>
                  </div>
                  <p className="text-sm text-[#3A3A3C] leading-relaxed">{ev.summary}</p>
                  <div className="text-xs font-mono text-[#636366] tabular-nums">
                    {ev.coordinates}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
