import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ShieldCheck,
  Users,
  Wind,
} from 'lucide-react';
import {
  AreaPrecacheBanner,
  Card,
  PrimaryButton,
  SecondaryButton,
  StepHeader,
} from '../components/Common';
import { DetailedWeatherReport, Rescue, WeatherScenarioKey } from '../types';
import {
  DEFAULT_TACTICAL_TEAMS,
  evaluateCellViability,
  WEATHER_PRESETS,
} from '../core/CausalityModel';
import { areaPrecacheService } from '../core/AreaPrecacheService';

interface ResourcesReviewScreenProps {
  rescue: Rescue;
  onBack: () => void;
  onConfirmAndStart: () => void;
}

type ReviewStep = 'ASSETS' | 'WEATHER' | 'SIGNOFF';

export const ResourcesReviewScreen: React.FC<ResourcesReviewScreenProps> = ({
  rescue,
  onBack,
  onConfirmAndStart,
}) => {
  const [reviewStep, setReviewStep] = useState<ReviewStep>('ASSETS');
  const [assumptionsChecked, setAssumptionsChecked] = useState(
    rescue.assumptions_reviewed || false
  );
  const [radiosChecked, setRadiosChecked] = useState(
    rescue.radio_allocations_confirmed || false
  );
  const [weather, setWeather] = useState<DetailedWeatherReport>(WEATHER_PRESETS.BASELINE);

  const isConfirmed = assumptionsChecked && radiosChecked;

  const sampleCell = rescue.plan?.regions?.[0]?.cell || {
    cell_id: 'hex:0:0',
    centre: rescue.last_known_location,
    boundary: [],
    terrain: 'OPEN_MOORLAND' as const,
    area_km2: 1.2,
  };

  const causalityReport = evaluateCellViability(sampleCell, weather, DEFAULT_TACTICAL_TEAMS);

  const scenarios: Array<{ key: WeatherScenarioKey; label: string; tag: string }> = [
    { key: 'BASELINE', label: 'Baseline', tag: 'Storey Arms' },
    { key: 'SUMMIT_GALE', label: 'Summit Gale', tag: '54 kt Gusts' },
    { key: 'CWM_FOG', label: 'Dense Fog', tag: '180m Vis' },
    { key: 'FREEZING_NIGHT', label: 'Night Freeze', tag: '-11°C Chill' },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="06"
        stepTitle="Commander Confirmation"
        missionRef={rescue.mission_reference}
        onBack={onBack}
        backLabel="Search Plan"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
        {/* 3-Step Calm Segmented Control */}
        <div className="hig-segmented-control" role="tablist" aria-label="Confirmation steps">
          <button
            type="button"
            role="tab"
            aria-selected={reviewStep === 'ASSETS'}
            onClick={() => setReviewStep('ASSETS')}
            className={`hig-segment-btn ${reviewStep === 'ASSETS' ? 'active' : ''}`}
          >
            <Users size={18} />
            <span>1. Assets</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={reviewStep === 'WEATHER'}
            onClick={() => setReviewStep('WEATHER')}
            className={`hig-segment-btn ${reviewStep === 'WEATHER' ? 'active' : ''}`}
          >
            <Wind size={18} />
            <span>2. Weather</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={reviewStep === 'SIGNOFF'}
            onClick={() => setReviewStep('SIGNOFF')}
            className={`hig-segment-btn ${reviewStep === 'SIGNOFF' ? 'active' : ''}`}
          >
            <ShieldCheck size={18} />
            <span>3. Sign-Off</span>
          </button>
        </div>

        {/* STEP 1: ASSETS & GEAR */}
        {reviewStep === 'ASSETS' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-xl font-bold text-[#1C1C1E]">Team Viability</h1>
                <span className="font-mono text-sm font-bold text-[#15803D] tabular-nums">
                  {causalityReport.overall_score}% Viable
                </span>
              </div>

              <div className="divide-y divide-[#D1D1D6]">
                {causalityReport.team_assessments.slice(0, 5).map((team) => (
                  <div key={team.team_id} className="py-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-[#1C1C1E]">
                        Team {team.callsign}
                      </span>
                      <span
                        className={`text-sm font-bold ${
                          team.status === 'VIABLE'
                            ? 'text-[#15803D]'
                            : team.status === 'DEGRADED'
                            ? 'text-[#9A690B]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {team.status}
                      </span>
                    </div>
                    <p className="text-sm text-[#636366]">{team.reason}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="space-y-3">
              <h2 className="text-lg font-bold text-[#1C1C1E]">Model Directive</h2>
              <p className="text-base text-[#3A3A3C] leading-relaxed">
                {causalityReport.primary_recommendation}
              </p>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SecondaryButton onClick={onBack} icon={<ArrowLeft size={20} />} className="w-full">
                Back to Plan
              </SecondaryButton>
              <PrimaryButton
                onClick={() => setReviewStep('WEATHER')}
                icon={<ArrowRight size={20} />}
                className="w-full"
              >
                Next: Weather &amp; Cache
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* STEP 2: WEATHER & OFFLINE CACHE */}
        {reviewStep === 'WEATHER' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#1C1C1E]">Check Weather Envelope</h1>
                <p className="text-sm text-[#636366] mt-0.5">
                  Wind {Math.round(weather.wind_ms * 1.944)} kt · Gusts{' '}
                  {Math.round(weather.gust_ms * 1.944)} kt · Ceiling {weather.cloud_ceiling_m}m
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {scenarios.map((sc) => {
                  const active = weather.scenario === sc.key;
                  return (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => setWeather(WEATHER_PRESETS[sc.key])}
                      className={`min-h-[64px] p-4 rounded-2xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? 'bg-[#007AFF] text-white border-[#0062CC]'
                          : 'bg-[#F2F2F7] text-[#1C1C1E] border-[#D1D1D6] hover:bg-[#E5E5EA]'
                      }`}
                    >
                      <div className="text-base font-bold">{sc.label}</div>
                      <div className={`text-xs font-mono ${active ? 'text-white/85' : 'text-[#636366]'}`}>
                        {sc.tag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            <AreaPrecacheBanner rescue={rescue} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SecondaryButton
                onClick={() => setReviewStep('ASSETS')}
                icon={<ArrowLeft size={20} />}
                className="w-full"
              >
                Back: Assets
              </SecondaryButton>
              <PrimaryButton
                onClick={() => setReviewStep('SIGNOFF')}
                icon={<ArrowRight size={20} />}
                className="w-full"
              >
                Next: Final Sign-Off
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* STEP 3: COMMANDER SIGN-OFF & DEPLOY */}
        {reviewStep === 'SIGNOFF' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#1C1C1E]">Commander Sign-Off</h1>
                <p className="text-sm text-[#636366] mt-0.5">
                  Tap both confirmations below to deploy and cache the search area.
                </p>
              </div>

              <button
                type="button"
                role="checkbox"
                aria-checked={assumptionsChecked}
                onClick={() => setAssumptionsChecked((v) => !v)}
                className={`w-full min-h-[76px] p-5 rounded-2xl border-2 text-left flex items-start gap-4 transition-all active:scale-[0.99] cursor-pointer ${
                  assumptionsChecked
                    ? 'bg-[#E8F8EE] border-[#34C759]'
                    : 'bg-[#F2F2F7] border-[#D1D1D6] hover:bg-[#E5E5EA]'
                }`}
              >
                <CheckCircle2
                  size={26}
                  className={`shrink-0 mt-0.5 ${
                    assumptionsChecked ? 'text-[#15803D]' : 'text-[#8E8E93]'
                  }`}
                />
                <div className="space-y-1">
                  <div className="text-base font-bold text-[#1C1C1E]">
                    Search area assumptions reviewed
                  </div>
                  <div className="text-sm text-[#3A3A3C]">
                    Confirmed initial contours guide allocation without confirming subject location.
                  </div>
                </div>
              </button>

              <button
                type="button"
                role="checkbox"
                aria-checked={radiosChecked}
                onClick={() => setRadiosChecked((v) => !v)}
                className={`w-full min-h-[76px] p-5 rounded-2xl border-2 text-left flex items-start gap-4 transition-all active:scale-[0.99] cursor-pointer ${
                  radiosChecked
                    ? 'bg-[#E8F8EE] border-[#34C759]'
                    : 'bg-[#F2F2F7] border-[#D1D1D6] hover:bg-[#E5E5EA]'
                }`}
              >
                <CheckCircle2
                  size={26}
                  className={`shrink-0 mt-0.5 ${
                    radiosChecked ? 'text-[#15803D]' : 'text-[#8E8E93]'
                  }`}
                />
                <div className="space-y-1">
                  <div className="text-base font-bold text-[#1C1C1E]">
                    VHF radio channels confirmed
                  </div>
                  <div className="text-sm text-[#3A3A3C]">
                    Alpha on Ch 1, Bravo on Ch 2 · Signed under Commander{' '}
                    <span className="font-mono font-bold">{rescue.commander_reference}</span>.
                  </div>
                </div>
              </button>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SecondaryButton
                onClick={() => setReviewStep('WEATHER')}
                icon={<ArrowLeft size={20} />}
                className="w-full"
              >
                Back: Weather
              </SecondaryButton>
              <PrimaryButton
                size="lg"
                onClick={() => {
                  areaPrecacheService.triggerAreaPrecache(rescue, {
                    triggeredFrom: 'Step 06 Confirm & Start Operation',
                  });
                  onConfirmAndStart();
                }}
                disabled={!isConfirmed}
                icon={<Compass size={22} />}
                className="w-full"
              >
                Confirm &amp; Start
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
