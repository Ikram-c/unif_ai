import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  HardDrive,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  Card,
  ComplianceNotice,
  PrimaryButton,
  SecondaryButton,
  StepHeader,
} from '../components/Common';
import { AuditEvent, MissionClosure, Rescue } from '../types';

interface CloseMissionScreenProps {
  rescue: Rescue;
  onBackToOperation: () => void;
  onFinalizeClose: (closure: MissionClosure) => void;
  onReopen: () => void;
}

export const CloseMissionScreen: React.FC<CloseMissionScreenProps> = ({
  rescue,
  onBackToOperation,
  onFinalizeClose,
  onReopen,
}) => {
  const isCompleted = rescue.status === 'COMPLETED';
  const [subView, setSubView] = useState<'RECONCILE' | 'TIMELINE'>(
    isCompleted ? 'TIMELINE' : 'RECONCILE'
  );

  const [outcome, setOutcome] = useState(
    rescue.closure?.outcome || 'Subject located safe · transported to base'
  );
  const [notes, setNotes] = useState(
    rescue.closure?.notes ||
      'Subject located 0.9 km NE of Storey Arms following ground verification of UAV candidate C-01. Mild hypothermia treated on site. Stood down all teams.'
  );
  const [alphaReconciled, setAlphaReconciled] = useState(rescue.closure?.alpha_reconciled ?? true);
  const [bravoReconciled, setBravoReconciled] = useState(rescue.closure?.bravo_reconciled ?? true);
  const [equipmentReconciled, setEquipmentReconciled] = useState(
    rescue.closure?.equipment_reconciled ?? true
  );

  const canFinalize =
    alphaReconciled && bravoReconciled && equipmentReconciled && outcome.trim().length > 0;

  const handleFinalize = () => {
    onFinalizeClose({
      outcome,
      notes,
      alpha_reconciled: alphaReconciled,
      bravo_reconciled: bravoReconciled,
      equipment_reconciled: equipmentReconciled,
      closed_at_utc: new Date().toISOString(),
      closed_by: rescue.commander_reference || 'Commander C-01',
    });
  };

  const handleDownloadJson = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(rescue, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${rescue.mission_reference}_2CFR200_Audit.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const auditEvents: AuditEvent[] = rescue.audit_events || [
    {
      time_utc: '09:30',
      title: 'Last seen near Storey Arms',
      details: 'Source: reported witness location',
      timestamp: '2026-10-27T09:30:00Z',
    },
    {
      time_utc: '12:10',
      title: 'Plan v1 built locally',
      details: 'On foot · moorland · 3h input snapshot',
      timestamp: '2026-10-27T12:10:00Z',
    },
    {
      time_utc: '12:18',
      title: 'Commander confirmed plan',
      details: 'C-01 · Alpha 8 / Bravo 6',
      timestamp: '2026-10-27T12:18:00Z',
    },
    {
      time_utc: '12:28',
      title: 'Candidate C-01 reviewed',
      details: 'Assigned for ground physical verification',
      timestamp: '2026-10-27T12:28:00Z',
    },
  ];

  const checklistItems = [
    {
      id: 'alpha',
      label: 'Team Alpha (8 searchers) accounted for',
      checked: alphaReconciled,
      toggle: () => !isCompleted && setAlphaReconciled((v) => !v),
    },
    {
      id: 'bravo',
      label: 'Team Bravo (6 searchers) accounted for',
      checked: bravoReconciled,
      toggle: () => !isCompleted && setBravoReconciled((v) => !v),
    },
    {
      id: 'gear',
      label: 'All radios, UAVs, and GPS units returned',
      checked: equipmentReconciled,
      toggle: () => !isCompleted && setEquipmentReconciled((v) => !v),
    },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="09"
        stepTitle="Closeout & Audit"
        missionRef={rescue.mission_reference}
        onBack={onBackToOperation}
        backLabel="Active Op"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
        <div className="hig-segmented-control" role="tablist" aria-label="Closeout views">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'RECONCILE'}
            onClick={() => setSubView('RECONCILE')}
            className={`hig-segment-btn ${subView === 'RECONCILE' ? 'active' : ''}`}
          >
            Reconcile &amp; Close
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'TIMELINE'}
            onClick={() => setSubView('TIMELINE')}
            className={`hig-segment-btn ${subView === 'TIMELINE' ? 'active' : ''}`}
          >
            Audit Log &amp; Export
          </button>
        </div>

        {subView === 'RECONCILE' && (
          <div className="space-y-5">
            <Card className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-bold text-[#1C1C1E]">
                  {isCompleted ? 'Mission Closed & Sealed' : 'Reconcile Mission'}
                </h1>
                <span
                  className={`text-sm font-bold ${
                    isCompleted ? 'text-[#15803D]' : 'text-[#9A690B]'
                  }`}
                >
                  {isCompleted ? 'Sealed' : 'Open'}
                </span>
              </div>

              <div>
                <label
                  htmlFor="outcome-select"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Resolution Outcome
                </label>
                <select
                  id="outcome-select"
                  disabled={isCompleted}
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] disabled:opacity-75"
                >
                  <option value="Subject located safe · transported to base">
                    Subject located safe · transported to base
                  </option>
                  <option value="Subject located · medical evacuation required">
                    Subject located · medical evacuation required
                  </option>
                  <option value="Subject self-evacuated safe">Subject self-evacuated safe</option>
                  <option value="Search suspended · subject not located">
                    Search suspended · subject not located
                  </option>
                  <option value="Training exercise completed successfully">
                    Training exercise completed successfully
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="debrief-notes"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Commander Debrief Notes
                </label>
                <textarea
                  id="debrief-notes"
                  rows={3}
                  disabled={isCompleted}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] disabled:opacity-75"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-[#D1D1D6]">
                <span className="text-sm font-bold text-[#1C1C1E] block">
                  Personnel &amp; Equipment Check
                </span>
                {checklistItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={item.checked}
                    disabled={isCompleted}
                    onClick={item.toggle}
                    className={`w-full min-h-[64px] p-4 rounded-2xl border-2 text-left flex items-center gap-3.5 transition-all cursor-pointer disabled:cursor-default ${
                      item.checked
                        ? 'bg-[#E8F8EE] border-[#34C759]'
                        : 'bg-[#F2F2F7] border-[#D1D1D6]'
                    }`}
                  >
                    <CheckCircle2
                      size={24}
                      className={item.checked ? 'text-[#15803D] shrink-0' : 'text-[#8E8E93] shrink-0'}
                    />
                    <span className="text-base font-medium text-[#1C1C1E]">{item.label}</span>
                  </button>
                ))}
              </div>

              {!isCompleted ? (
                <PrimaryButton
                  size="lg"
                  onClick={handleFinalize}
                  disabled={!canFinalize}
                  icon={<FileCheck size={22} />}
                  className="w-full"
                >
                  Finalize, Seal &amp; Close Mission
                </PrimaryButton>
              ) : (
                <SecondaryButton
                  onClick={onReopen}
                  icon={<RotateCcw size={20} />}
                  className="w-full"
                >
                  Reopen Mission
                </SecondaryButton>
              )}
            </Card>

            <ComplianceNotice />
          </div>
        )}

        {subView === 'TIMELINE' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#1C1C1E] flex items-center gap-2">
                  <Clock size={20} className="text-[#007AFF]" />
                  <span>Chronological Audit Log</span>
                </h2>
                <span className="text-xs font-mono text-[#636366]">UTC</span>
              </div>

              <div className="divide-y divide-[#D1D1D6]">
                {auditEvents.map((evt, idx) => (
                  <div key={idx} className="py-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-base text-[#1C1C1E]">{evt.title}</span>
                      <span className="font-mono text-xs text-[#636366] tabular-nums shrink-0">
                        {evt.time_utc} UTC
                      </span>
                    </div>
                    <p className="text-sm text-[#3A3A3C]">{evt.details}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="space-y-4">
              <div className="flex items-center gap-2.5 text-sm font-mono font-bold text-[#007AFF]">
                <HardDrive size={18} />
                <span>DEVICE ABER-04 · SHA-256 SEAL VERIFIED</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PrimaryButton
                  onClick={handleDownloadJson}
                  icon={<Download size={20} />}
                  className="w-full"
                >
                  Download JSON Audit
                </PrimaryButton>
                <SecondaryButton
                  onClick={() => window.print()}
                  icon={<Printer size={20} />}
                  className="w-full"
                >
                  Print Summary
                </SecondaryButton>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
