import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudRain,
  Eye,
  Minus,
  Plus,
  Thermometer,
  Wind,
} from 'lucide-react';
import { DetailedWeatherReport, Rescue, WeatherScenarioKey } from '../types';
import { ActiveOperationController } from '../hooks/useActiveOperationState';
import { AreaPrecacheBanner, Card, StepHeader } from '../components/Common';

interface ActiveWeatherScreenProps {
  rescue: Rescue;
  op: ActiveOperationController;
}

export const ActiveWeatherScreen: React.FC<ActiveWeatherScreenProps> = ({ rescue, op }) => {
  const [subView, setSubView] = useState<'OVERVIEW' | 'ADJUST'>('OVERVIEW');
  const w = op.weather;

  const knots = Math.round(w.wind_ms * 1.944);
  const gustKnots = Math.round(w.gust_ms * 1.944);

  const isUavGrounded = w.gust_ms > 16.5 || w.cloud_ceiling_m < 600;
  const isK9Impaired = w.wind_ms > 13 || w.precipitation_mm_h > 4;
  const isHeloGrounded =
    w.gust_ms > 24 || w.cloud_ceiling_m < 350 || w.visibility_m < 800;

  const scenarios: Array<{ key: WeatherScenarioKey; label: string; tag: string }> = [
    { key: 'BASELINE', label: 'Baseline', tag: 'Storey Arms' },
    { key: 'SUMMIT_GALE', label: 'Summit Gale', tag: '54 kt Gusts' },
    { key: 'CWM_FOG', label: 'Dense Fog', tag: '180m Vis' },
    { key: 'FREEZING_NIGHT', label: 'Night Freeze', tag: '-11°C Chill' },
  ];

  const adjustMetric = (
    key: keyof DetailedWeatherReport,
    delta: number,
    min: number,
    max: number
  ) => {
    const current = Number(w[key]) || 0;
    const next = Math.max(min, Math.min(max, Math.round((current + delta) * 10) / 10));
    op.handleUpdateWeather({
      ...w,
      [key]: next,
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="WEATHER"
        stepTitle="Conditions & Offline Cache"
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

        {/* 2-View Segmented Control (56px) */}
        <div className="hig-segmented-control" role="tablist" aria-label="Weather screen views">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'OVERVIEW'}
            onClick={() => setSubView('OVERVIEW')}
            className={`hig-segment-btn ${subView === 'OVERVIEW' ? 'active' : ''}`}
          >
            Forecast &amp; Cache
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'ADJUST'}
            onClick={() => setSubView('ADJUST')}
            className={`hig-segment-btn ${subView === 'ADJUST' ? 'active' : ''}`}
          >
            Adjust Conditions
          </button>
        </div>

        {subView === 'OVERVIEW' && (
          <div className="space-y-5">
            {/* 4 Large Glove-Friendly Weather Scenario Presets */}
            <Card className="space-y-4">
              <h1 className="text-lg font-bold text-[#1C1C1E]">Weather Presets</h1>
              <div className="grid grid-cols-2 gap-3">
                {scenarios.map((sc) => {
                  const selected = w.scenario === sc.key;
                  return (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => op.handleSelectScenario(sc.key)}
                      className={`min-h-[68px] p-4 rounded-2xl border text-left transition-all active:scale-[0.98] cursor-pointer ${
                        selected
                          ? 'bg-[#007AFF] text-white border-[#0062CC]'
                          : 'bg-[#F2F2F7] text-[#1C1C1E] border-[#D1D1D6] hover:bg-[#E5E5EA]'
                      }`}
                    >
                      <div className="text-base font-bold">{sc.label}</div>
                      <div
                        className={`text-xs font-mono mt-0.5 ${
                          selected ? 'text-white/85' : 'text-[#636366]'
                        }`}
                      >
                        {sc.tag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* 4 Clear Headline Readings */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-[#636366] font-medium">
                  <Wind size={18} className="text-[#007AFF]" />
                  <span>Wind ({w.wind_dir_cardinal})</span>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1C1C1E]">
                  {knots} kt
                </div>
                <div className="text-sm font-mono text-[#9A690B] tabular-nums">
                  Gusts {gustKnots} kt
                </div>
              </Card>

              <Card className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-[#636366] font-medium">
                  <Thermometer size={18} className="text-[#007AFF]" />
                  <span>Temperature</span>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1C1C1E]">
                  {w.temperature_c.toFixed(1)}°C
                </div>
                <div
                  className={`text-sm font-mono tabular-nums ${
                    w.wind_chill_c < 0 ? 'text-[#B91C1C] font-semibold' : 'text-[#636366]'
                  }`}
                >
                  Chill {w.wind_chill_c.toFixed(1)}°C
                </div>
              </Card>

              <Card className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-[#636366] font-medium">
                  <Cloud size={18} className="text-[#007AFF]" />
                  <span>Cloud Base</span>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1C1C1E]">
                  {w.cloud_ceiling_m} m
                </div>
                <div
                  className={`text-sm font-medium ${
                    w.cloud_ceiling_m < 886 ? 'text-[#B91C1C]' : 'text-[#15803D]'
                  }`}
                >
                  {w.cloud_ceiling_m < 886 ? 'Below summit' : 'Clears summit'}
                </div>
              </Card>

              <Card className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-[#636366] font-medium">
                  <Eye size={18} className="text-[#007AFF]" />
                  <span>Visibility</span>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1C1C1E]">
                  {w.visibility_m >= 1000
                    ? `${(w.visibility_m / 1000).toFixed(1)} km`
                    : `${w.visibility_m} m`}
                </div>
                <div className="text-sm text-[#636366] font-mono tabular-nums">
                  Rain {w.precipitation_mm_h.toFixed(1)} mm/h
                </div>
              </Card>
            </div>

            {/* Clear Asset Viability Readout */}
            <Card className="space-y-3">
              <h2 className="text-base font-bold text-[#1C1C1E]">Asset Viability Limits</h2>
              <div className="divide-y divide-[#D1D1D6]">
                <div className="hig-list-row py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-base text-[#1C1C1E]">Airborne UAV</span>
                  <span
                    className={`font-bold text-base ${
                      isUavGrounded ? 'text-[#B91C1C]' : 'text-[#15803D]'
                    }`}
                  >
                    {isUavGrounded ? 'Grounded (Wind/Ceiling)' : 'Cleared to Fly'}
                  </span>
                </div>
                <div className="hig-list-row py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-base text-[#1C1C1E]">K9 Scent Teams</span>
                  <span
                    className={`font-bold text-base ${
                      isK9Impaired ? 'text-[#9A690B]' : 'text-[#15803D]'
                    }`}
                  >
                    {isK9Impaired ? 'Degraded Scent Cone' : 'Optimal'}
                  </span>
                </div>
                <div className="hig-list-row py-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-base text-[#1C1C1E]">Helicopter Evac</span>
                  <span
                    className={`font-bold text-base ${
                      isHeloGrounded ? 'text-[#B91C1C]' : 'text-[#15803D]'
                    }`}
                  >
                    {isHeloGrounded ? 'No-Fly Conditions' : 'Flight Viable'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Offline Area Pre-Cache Status */}
            <AreaPrecacheBanner rescue={rescue} />
          </div>
        )}

        {subView === 'ADJUST' && (
          <Card className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#1C1C1E]">Manual Condition Steppers</h2>
              <p className="text-sm text-[#636366] mt-0.5">
                Tap large - / + buttons to simulate field weather changes.
              </p>
            </div>

            {(
              [
                {
                  key: 'gust_ms' as const,
                  label: 'Wind Gusts',
                  display: `${Math.round(w.gust_ms * 1.944)} kt (${w.gust_ms.toFixed(1)} m/s)`,
                  step: 2,
                  min: 2,
                  max: 35,
                  icon: <Wind size={18} className="text-[#007AFF]" />,
                },
                {
                  key: 'cloud_ceiling_m' as const,
                  label: 'Cloud Ceiling',
                  display: `${w.cloud_ceiling_m} m ASL`,
                  step: 100,
                  min: 100,
                  max: 2000,
                  icon: <Cloud size={18} className="text-[#007AFF]" />,
                },
                {
                  key: 'visibility_m' as const,
                  label: 'Visibility',
                  display:
                    w.visibility_m >= 1000
                      ? `${(w.visibility_m / 1000).toFixed(1)} km`
                      : `${w.visibility_m} m`,
                  step: 250,
                  min: 100,
                  max: 10000,
                  icon: <Eye size={18} className="text-[#007AFF]" />,
                },
                {
                  key: 'precipitation_mm_h' as const,
                  label: 'Rainfall Rate',
                  display: `${w.precipitation_mm_h.toFixed(1)} mm/h`,
                  step: 1,
                  min: 0,
                  max: 20,
                  icon: <CloudRain size={18} className="text-[#007AFF]" />,
                },
              ] as const
            ).map((row) => (
              <div
                key={row.key}
                className="p-4 rounded-2xl bg-[#F2F2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#636366]">
                    {row.icon}
                    <span>{row.label}</span>
                  </div>
                  <div className="text-lg font-bold font-mono tabular-nums text-[#1C1C1E]">
                    {row.display}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:w-44">
                  <button
                    type="button"
                    onClick={() => adjustMetric(row.key, -row.step, row.min, row.max)}
                    className="min-h-[56px] rounded-2xl bg-white hover:bg-[#E5E5EA] border border-[#D1D1D6] text-[#1C1C1E] flex items-center justify-center active:scale-[0.97] cursor-pointer"
                    aria-label={`Decrease ${row.label}`}
                  >
                    <Minus size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustMetric(row.key, row.step, row.min, row.max)}
                    className="min-h-[56px] rounded-2xl bg-white hover:bg-[#E5E5EA] border border-[#D1D1D6] text-[#1C1C1E] flex items-center justify-center active:scale-[0.97] cursor-pointer"
                    aria-label={`Increase ${row.label}`}
                  >
                    <Plus size={22} />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
};
