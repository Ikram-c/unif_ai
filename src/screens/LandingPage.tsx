import React from 'react';
import { BookOpen, Compass, Layers, Play, Plus } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/Common';
import { Rescue } from '../types';

interface LandingPageProps {
  activeRescue?: Rescue;
  completedCount: number;
  onEnterWorkspace: () => void;
  onResumeActiveOperation: () => void;
  onStartNewIncident: () => void;
  onOpenFieldGuide: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  activeRescue,
  completedCount,
  onEnterWorkspace,
  onResumeActiveOperation,
  onStartNewIncident,
  onOpenFieldGuide,
}) => {
  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <div className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 hig-safe-area">
        <div className="w-full max-w-xl space-y-8">
          {/* Calm Header Identity */}
          <div className="space-y-3 text-center">
            <div className="w-16 h-16 hig-app-icon bg-[#007AFF] text-white flex items-center justify-center mx-auto shadow-sm">
              <Compass size={34} strokeWidth={2.2} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1C1E] tracking-tight [text-wrap:balance]">
                AberTech Mountain Rescue
              </h1>
              <p className="text-base text-[#636366] font-medium">
                {activeRescue
                  ? `${activeRescue.mission_reference} · ${activeRescue.mission_name} · Offline Ready`
                  : `${completedCount} archived missions · Offline Ready`}
              </p>
            </div>
          </div>

          {/* Simple 3-Button Glove-Ready Launchpad (64px tall buttons, 16px gaps) */}
          <div className="space-y-4">
            <PrimaryButton
              size="lg"
              onClick={onResumeActiveOperation}
              icon={<Play size={22} />}
              className="w-full"
            >
              {activeRescue
                ? `Resume ${activeRescue.mission_reference}`
                : 'Open Active Operation'}
            </PrimaryButton>

            <SecondaryButton
              size="lg"
              onClick={onEnterWorkspace}
              icon={<Layers size={22} />}
              className="w-full"
            >
              Missions &amp; Archive
            </SecondaryButton>

            <SecondaryButton
              size="lg"
              onClick={onStartNewIncident}
              icon={<Plus size={22} />}
              className="w-full"
            >
              New Incident Setup
            </SecondaryButton>
          </div>

          {/* Quiet Link to Separate Field Guide & Compliance Screen */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={onOpenFieldGuide}
              className="min-h-[56px] px-6 rounded-2xl text-base font-semibold text-[#3A3A3C] hover:text-[#007AFF] hover:bg-white transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <BookOpen size={20} className="text-[#007AFF]" />
              <span>Field Guide, Workflow &amp; Compliance</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
