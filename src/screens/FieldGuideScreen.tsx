import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CloudDownload,
  Lock,
  MapPin,
  Radio,
  Scale,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';

interface FieldGuideScreenProps {
  completedCount: number;
  onBack: () => void;
  onNavigateToStep: (step: number) => void;
  onOpenLegal: () => void;
}

type GuideTab = 'CAPABILITIES' | 'WORKFLOW' | 'COMPLIANCE';

export const FieldGuideScreen: React.FC<FieldGuideScreenProps> = ({
  completedCount,
  onBack,
  onNavigateToStep,
  onOpenLegal,
}) => {
  const [tab, setTab] = useState<GuideTab>('CAPABILITIES');

  const capabilities = [
    {
      title: 'Probability Contours & Sectors',
      summary: 'Calculates 50%, 75%, and 95% reach contours and H3 hexagonal sectors.',
      step: 5,
      icon: <MapPin size={22} className="text-[#007AFF]" />,
    },
    {
      title: 'Weather & Asset Viability',
      summary: 'Checks wind gusts, cloud base, and rain limits for UAVs, K9s, and helicopters.',
      step: 6,
      icon: <Wind size={22} className="text-[#FF9500]" />,
    },
    {
      title: 'Boundary Drift & Live GPS',
      summary: 'Tracks live team coordinates, battery health, and sector boundary breaches.',
      step: 7,
      icon: <Radio size={22} className="text-[#34C759]" />,
    },
    {
      title: 'Offline Area Cache & Audit Trail',
      summary: 'Pre-caches Z11–Z14 map tiles and exports signed 2 C.F.R. § 200 JSON records.',
      step: 9,
      icon: <CloudDownload size={22} className="text-[#5856D6]" />,
    },
  ];

  const workflowSteps = [
    { step: 1, label: '01 · Missions & Archive', desc: 'Open active rescue or sealed records.' },
    { step: 2, label: '02 · Incident Details', desc: 'Record reference, agency, and commander.' },
    { step: 3, label: '03 · Last Known Location', desc: 'Set LKP coordinates and uncertainty.' },
    { step: 4, label: '04 · Subject & Window', desc: 'Select mobility mode and time elapsed.' },
    { step: 5, label: '05 · Search Plan Area', desc: 'Review probability contours and offline cache.' },
    { step: 6, label: '06 · Resource Sign-Off', desc: 'Check weather limits and deploy teams.' },
    { step: 7, label: '07 · Active Operation', desc: 'Dedicated Map, Teams, Weather, and Log screens.' },
    { step: 8, label: '08 · Evidence Review', desc: 'Assign ground teams to verify UAV targets.' },
    { step: 9, label: '09 · Closeout & Audit', desc: 'Reconcile personnel and export audit log.' },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="GUIDE"
        stepTitle="Field Guide & Compliance"
        onBack={onBack}
        backLabel="Home"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-4xl mx-auto w-full space-y-5">
        <div className="hig-segmented-control" role="tablist" aria-label="Guide sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'CAPABILITIES'}
            onClick={() => setTab('CAPABILITIES')}
            className={`hig-segment-btn ${tab === 'CAPABILITIES' ? 'active' : ''}`}
          >
            Capabilities
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'WORKFLOW'}
            onClick={() => setTab('WORKFLOW')}
            className={`hig-segment-btn ${tab === 'WORKFLOW' ? 'active' : ''}`}
          >
            Workflow
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'COMPLIANCE'}
            onClick={() => setTab('COMPLIANCE')}
            className={`hig-segment-btn ${tab === 'COMPLIANCE' ? 'active' : ''}`}
          >
            Compliance
          </button>
        </div>

        {tab === 'CAPABILITIES' && (
          <div className="space-y-3">
            {capabilities.map((cap) => (
              <button
                key={cap.title}
                type="button"
                onClick={() => onNavigateToStep(cap.step)}
                className="w-full min-h-[84px] p-5 rounded-2xl bg-white border border-[#D1D1D6] hover:border-[#007AFF] text-left flex items-center justify-between gap-4 transition-all active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#F2F2F7] flex items-center justify-center shrink-0">
                    {cap.icon}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-base font-bold text-[#1C1C1E]">{cap.title}</div>
                    <p className="text-sm text-[#636366] leading-snug">{cap.summary}</p>
                  </div>
                </div>
                <ChevronRight size={22} className="text-[#8E8E93] shrink-0" />
              </button>
            ))}
          </div>
        )}

        {tab === 'WORKFLOW' && (
          <div className="hig-inset-group divide-y divide-[#D1D1D6]">
            {workflowSteps.map((st) => (
              <button
                key={st.step}
                type="button"
                onClick={() => onNavigateToStep(st.step)}
                className="w-full min-h-[72px] p-5 text-left hover:bg-[#F2F2F7] flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-base font-bold text-[#1C1C1E]">{st.label}</div>
                  <div className="text-sm text-[#636366]">{st.desc}</div>
                </div>
                <ChevronRight size={22} className="text-[#8E8E93] shrink-0" />
              </button>
            ))}
          </div>
        )}

        {tab === 'COMPLIANCE' && (
          <div className="space-y-4">
            <Card className="space-y-4">
              <div className="flex items-center gap-3">
                <ShieldCheck size={24} className="text-[#007AFF] shrink-0" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">Glove &amp; Field Ergonomics</h2>
              </div>
              <div className="divide-y divide-[#D1D1D6] text-base">
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">Touch Targets</span>
                  <span className="font-mono font-bold text-[#1C1C1E]">56–64 px</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">Offline Map Cache</span>
                  <span className="font-mono font-bold text-[#1C1C1E]">48 Tiles · 18 Sectors</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">Appearance Modes</span>
                  <span className="font-semibold text-[#1C1C1E]">Light · Hi-Vis · Dark</span>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <Lock size={24} className="text-[#34C759] shrink-0" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">
                  Local Privacy &amp; 2 C.F.R. § 200.334
                </h2>
              </div>
              <p className="text-sm text-[#3A3A3C] leading-relaxed">
                All mission records, coordinates, and radio logs stay stored locally on-device with
                3-year retention ({completedCount} sealed missions archived).
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <PrimaryButton onClick={() => onNavigateToStep(9)} icon={<ArrowRight size={20} />}>
                  Open Audit Log
                </PrimaryButton>
                <SecondaryButton onClick={onOpenLegal} icon={<Scale size={20} />}>
                  Legal, UK/EU GDPR &amp; Data Rights
                </SecondaryButton>
              </div>
            </Card>
          </div>
        )}

        <div className="pt-2">
          <SecondaryButton onClick={onBack} icon={<ArrowLeft size={20} />} className="w-full sm:w-auto">
            Back to Launchpad
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
};
