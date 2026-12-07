import React from 'react';
import { AlertTriangle, CheckCircle2, Lock, Scale } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Common';

interface ConsentDisclaimerModalProps {
  onAcceptAll: () => void;
  onAcceptEssentialOnly: () => void;
  onOpenLegalHub: () => void;
}

export const ConsentDisclaimerModal: React.FC<ConsentDisclaimerModalProps> = ({
  onAcceptAll,
  onAcceptEssentialOnly,
  onOpenLegalHub,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-5 shadow-2xl border border-[#D1D1D6] max-h-[92dvh] overflow-y-auto">
        <div className="space-y-1.5 border-b border-[#D1D1D6] pb-4">
          <div className="text-xs font-semibold text-[#007AFF]">
            AberTech Mountain Rescue · UK &amp; EU GDPR Notice
          </div>
          <h2 id="consent-modal-title" className="text-2xl font-bold text-[#1C1C1E] tracking-tight">
            Life-Safety &amp; Privacy Notice
          </h2>
        </div>

        <div className="space-y-4">
          {/* Life-Safety Warning */}
          <div className="p-4 rounded-2xl bg-[#F2F2F7] border border-[#D1D1D6] space-y-1.5">
            <div className="flex items-center gap-2.5 text-base font-bold text-[#1C1C1E]">
              <AlertTriangle size={20} className="text-[#FF9500] shrink-0" />
              <span>Decision-Support Aid Only</span>
            </div>
            <p className="text-sm text-[#3A3A3C] leading-relaxed">
              This app is a tactical planning and demonstration interface, not a primary emergency
              dispatch system. In real emergencies, dial <strong>999 / 112</strong> and verify all
              routes, weather limits, and UAV leads with certified field equipment.
            </p>
          </div>

          {/* UK & EU GDPR Local-First Summary */}
          <div className="p-4 rounded-2xl bg-[#F2F2F7] border border-[#D1D1D6] space-y-1.5">
            <div className="flex items-center gap-2.5 text-base font-bold text-[#1C1C1E]">
              <Lock size={20} className="text-[#34C759] shrink-0" />
              <span>Local-First UK &amp; EU GDPR Privacy</span>
            </div>
            <p className="text-sm text-[#3A3A3C] leading-relaxed">
              Zero ad cookies or trackers. Mission logs stay stored locally on this device. Optional
              Open-Meteo weather and OpenStreetMap tile pre-caching transmit search area coordinates
              only. You can export or erase all data at any time.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <PrimaryButton
            size="lg"
            onClick={onAcceptAll}
            icon={<CheckCircle2 size={22} />}
            className="w-full"
          >
            Acknowledge &amp; Continue
          </PrimaryButton>

          <SecondaryButton onClick={onAcceptEssentialOnly} className="w-full">
            Essential Offline Only (No External Sync)
          </SecondaryButton>

          <button
            type="button"
            onClick={onOpenLegalHub}
            className="w-full min-h-[56px] px-4 rounded-2xl text-sm font-semibold text-[#007AFF] hover:bg-[#E8F2FF] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Scale size={18} />
            <span>Read Full Legal, GDPR &amp; Data Rights</span>
          </button>
        </div>
      </div>
    </div>
  );
};
