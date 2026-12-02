import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  MapPin,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  Card,
  DangerButton,
  PrimaryButton,
  SecondaryButton,
  StepHeader,
} from '../components/Common';
import { EvidenceCandidate, Rescue } from '../types';

interface EvidenceReviewScreenProps {
  rescue: Rescue;
  onBackToOperation: () => void;
  onVerifyCandidate: (candidateId: string, assignedTeam: string) => void;
  onRejectCandidate: (candidateId: string, reason: string) => void;
}

export const EvidenceReviewScreen: React.FC<EvidenceReviewScreenProps> = ({
  rescue,
  onBackToOperation,
  onVerifyCandidate,
  onRejectCandidate,
}) => {
  const [subView, setSubView] = useState<'DECISION' | 'TELEMETRY'>('DECISION');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignedTeam, setAssignedTeam] = useState('Alpha');

  const candidate: EvidenceCandidate | undefined = rescue.evidence_candidates?.[0];

  const handleConfirmVerification = () => {
    if (candidate) {
      onVerifyCandidate(candidate.id, assignedTeam);
      setShowAssignModal(false);
    }
  };

  const handleReject = () => {
    if (candidate) {
      onRejectCandidate(candidate.id, 'Visual check reveals rock outcrop shadow');
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="08"
        stepTitle="Evidence Review"
        missionRef={rescue.mission_reference}
        onBack={onBackToOperation}
        backLabel="Active Op"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
        {/* 2-View Switcher so decisions stay front and center */}
        <div className="hig-segmented-control" role="tablist" aria-label="Evidence sections">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'DECISION'}
            onClick={() => setSubView('DECISION')}
            className={`hig-segment-btn ${subView === 'DECISION' ? 'active' : ''}`}
          >
            Decision
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'TELEMETRY'}
            onClick={() => setSubView('TELEMETRY')}
            className={`hig-segment-btn ${subView === 'TELEMETRY' ? 'active' : ''}`}
          >
            Sensor Details
          </button>
        </div>

        {candidate ? (
          subView === 'DECISION' ? (
            <div className="space-y-5">
              <Card className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-mono font-bold text-[#007AFF]">
                      {candidate.id} · {candidate.platform_id} · Frame {candidate.frame_ref}
                    </div>
                    <h1 className="text-2xl font-bold text-[#1C1C1E] mt-1">
                      Thermal &amp; Optical Anomaly
                    </h1>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${
                      candidate.status === 'marked_for_field_verification'
                        ? 'text-[#15803D]'
                        : candidate.status === 'rejected'
                        ? 'text-[#B91C1C]'
                        : 'text-[#9A690B]'
                    }`}
                  >
                    {candidate.status === 'marked_for_field_verification'
                      ? 'Assigned'
                      : candidate.status === 'rejected'
                      ? 'Rejected'
                      : 'Unverified'}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F2F2F7] flex items-center gap-3.5">
                  <MapPin size={24} className="text-[#007AFF] shrink-0" />
                  <div>
                    <div className="font-mono text-lg font-bold text-[#1C1C1E] tabular-nums">
                      51.8720°N, 3.4695°W
                    </div>
                    <div className="text-sm text-[#636366]">
                      {candidate.distance_from_lkp_km} km ({candidate.bearing_from_lkp}) from LKP ·
                      +6.4°C thermal delta
                    </div>
                  </div>
                </div>

                <p className="text-base text-[#3A3A3C] leading-relaxed">{candidate.description}</p>

                {candidate.assigned_team && (
                  <div className="p-4 rounded-2xl bg-[#E8F8EE] text-[#15803D] font-semibold text-base flex items-center gap-2.5">
                    <CheckCircle2 size={20} />
                    <span>Assigned to Team {candidate.assigned_team} for physical check</span>
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-[#FFF8E6] border border-[#FF9500]/40 text-sm text-[#78350F] flex items-start gap-3">
                  <AlertTriangle size={20} className="text-[#D97706] shrink-0 mt-0.5" />
                  <span>
                    Airborne detections require physical verification by a ground team before confirming a find.
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  <PrimaryButton
                    size="lg"
                    onClick={() => setShowAssignModal(true)}
                    icon={<UserCheck size={22} />}
                    className="w-full"
                  >
                    Assign Team to Verify
                  </PrimaryButton>

                  <DangerButton
                    onClick={handleReject}
                    icon={<XCircle size={20} />}
                    className="w-full"
                  >
                    Reject as False Positive
                  </DangerButton>
                </div>
              </Card>
            </div>
          ) : (
            <Card className="space-y-4">
              <div className="flex items-center gap-3">
                <Camera size={22} className="text-[#007AFF]" />
                <h2 className="text-xl font-bold text-[#1C1C1E]">Airborne Sensor Metadata</h2>
              </div>

              <div className="divide-y divide-[#D1D1D6] text-base">
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Payload</span>
                  <span className="font-mono font-semibold text-[#1C1C1E]">Zenmuse H20T</span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Altitude / GSD</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    120m AGL · 2.1 cm/px
                  </span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Thermal Delta</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    +6.4°C above moorland
                  </span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Solar Angle</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    Elev 32° · Az 184°
                  </span>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Captured (UTC)</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    {new Date(candidate.captured_at_utc).toISOString().slice(11, 19)} UTC
                  </span>
                </div>
              </div>
            </Card>
          )
        ) : (
          <Card className="text-center py-12 space-y-2">
            <h2 className="text-lg font-bold text-[#1C1C1E]">No pending evidence candidates</h2>
            <p className="text-sm text-[#636366]">
              New airborne sensor anomalies will appear here automatically.
            </p>
          </Card>
        )}

        {/* Assign Ground Team Modal (Glove-Ready 68px choices) */}
        {showAssignModal && (
          <div
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowAssignModal(false)}
          >
            <div
              className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 space-y-5 shadow-2xl border border-[#D1D1D6]"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-center justify-between border-b border-[#D1D1D6] pb-3">
                <h3 className="font-bold text-lg text-[#1C1C1E]">Select Ground Team</h3>
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="min-h-[56px] min-w-[56px] rounded-2xl bg-[#F2F2F7] inline-flex items-center justify-center cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-3">
                {(
                  [
                    { id: 'Alpha', dist: 'Sector A · 0.3 km away' },
                    { id: 'Bravo', dist: 'Sector B · 0.9 km away' },
                  ] as const
                ).map((tm) => {
                  const selected = assignedTeam === tm.id;
                  return (
                    <button
                      key={tm.id}
                      type="button"
                      onClick={() => setAssignedTeam(tm.id)}
                      className={`w-full min-h-[68px] p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#007AFF] bg-[#E8F2FF]'
                          : 'border-[#D1D1D6] bg-[#F2F2F7] hover:bg-[#E5E5EA]'
                      }`}
                    >
                      <div className="text-base font-bold text-[#1C1C1E]">Team {tm.id}</div>
                      <div className="text-sm text-[#636366]">{tm.dist}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <SecondaryButton onClick={() => setShowAssignModal(false)} className="w-full">
                  Cancel
                </SecondaryButton>
                <PrimaryButton onClick={handleConfirmVerification} className="w-full">
                  Confirm
                </PrimaryButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
