import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Eye,
  HardDrive,
  Moon,
  RefreshCw,
  Server,
  Sun,
  ZoomIn,
} from 'lucide-react';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { rescueRepository } from '../data/RescueRepository';
import { settingsStore } from '../data/SettingsStore';
import { FieldLightingCondition, FieldUiScale } from '../types';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const [subView, setSubView] = useState<'DISPLAY' | 'GATEWAY'>('DISPLAY');
  const [settings, setSettings] = useState(settingsStore.settings);
  const [urlDraft, setUrlDraft] = useState(settings.baseUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    return settingsStore.subscribe(setSettings);
  }, []);

  const handleSaveAndTest = async () => {
    setTesting(true);
    settingsStore.update((s) => ({ ...s, baseUrl: urlDraft.trim() }));
    setSettings(settingsStore.settings);
    const result = await rescueRepository.checkHealth();
    setTestResult(result.detail);
    setTesting(false);
  };

  const handleToggleDemo = async () => {
    const next = !settings.forceDemo;
    settingsStore.update((s) => ({ ...s, forceDemo: next }));
    setSettings(settingsStore.settings);
    const result = await rescueRepository.checkHealth();
    setTestResult(result.detail);
  };

  const handleSetUiScale = (uiScale: FieldUiScale) => {
    settingsStore.update((s) => ({ ...s, uiScale }));
  };

  const handleSetLighting = (lightingCondition: FieldLightingCondition) => {
    settingsStore.update((s) => ({
      ...s,
      lightingCondition,
      darkMode: lightingCondition === 'night-vision',
    }));
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="SETTINGS"
        stepTitle="Display & Gateway"
        onBack={onBack}
        backLabel="Done"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
        <div className="hig-segmented-control" role="tablist" aria-label="Settings sections">
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'DISPLAY'}
            onClick={() => setSubView('DISPLAY')}
            className={`hig-segment-btn ${subView === 'DISPLAY' ? 'active' : ''}`}
          >
            Display &amp; Text
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'GATEWAY'}
            onClick={() => setSubView('GATEWAY')}
            className={`hig-segment-btn ${subView === 'GATEWAY' ? 'active' : ''}`}
          >
            Gateway &amp; Storage
          </button>
        </div>

        {subView === 'DISPLAY' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-[#1C1C1E]">Text Size</h1>
                <p className="text-sm text-[#636366] mt-0.5">
                  Glove-ready 56–64px touch targets are always enabled across every screen.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'standard' as FieldUiScale, title: '100% Standard', sub: '16px base' },
                    { id: 'weather-lg' as FieldUiScale, title: '115% Large', sub: '17px base' },
                    { id: 'storm-xl' as FieldUiScale, title: '130% Storm XL', sub: '18px base' },
                  ] as const
                ).map((item) => {
                  const active = (settings.uiScale || 'standard') === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSetUiScale(item.id)}
                      className={`min-h-[76px] p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? 'border-[#007AFF] bg-[#E8F2FF] text-[#0062CC]'
                          : 'border-[#D1D1D6] bg-[#F2F2F7] text-[#1C1C1E] hover:bg-[#E5E5EA]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-base font-bold flex items-center gap-2">
                          <ZoomIn size={18} />
                          <span>{item.title}</span>
                        </span>
                        {active && <CheckCircle2 size={20} className="text-[#007AFF] shrink-0" />}
                      </div>
                      <span className="text-xs font-mono text-[#636366]">{item.sub}</span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="space-y-4">
              <h2 className="text-xl font-bold text-[#1C1C1E]">Contrast &amp; Lighting</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'daylight-field' as FieldLightingCondition,
                      title: 'Light',
                      sub: 'Daylight standard',
                      icon: <Sun size={20} />,
                    },
                    {
                      id: 'poor-light-hivis' as FieldLightingCondition,
                      title: 'High Contrast',
                      sub: 'Bold outlines',
                      icon: <Eye size={20} />,
                    },
                    {
                      id: 'night-vision' as FieldLightingCondition,
                      title: 'Dark Mode',
                      sub: 'Low-light ops',
                      icon: <Moon size={20} />,
                    },
                  ] as const
                ).map((opt) => {
                  const active = (settings.lightingCondition || 'daylight-field') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSetLighting(opt.id)}
                      className={`min-h-[76px] p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-1.5 transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? 'border-[#007AFF] bg-[#E8F2FF] text-[#0062CC]'
                          : 'border-[#D1D1D6] bg-[#F2F2F7] text-[#1C1C1E] hover:bg-[#E5E5EA]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-base font-bold flex items-center gap-2">
                          {opt.icon}
                          <span>{opt.title}</span>
                        </span>
                        {active && <CheckCircle2 size={20} className="text-[#007AFF] shrink-0" />}
                      </div>
                      <span className="text-xs text-[#636366]">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {subView === 'GATEWAY' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Server size={22} className="text-[#007AFF]" />
                <h2 className="text-xl font-bold text-[#1C1C1E]">Team Radio Gateway</h2>
              </div>

              <div>
                <label
                  htmlFor="gateway-url-input"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Gateway Endpoint URL
                </label>
                <input
                  id="gateway-url-input"
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  className="w-full px-4 rounded-2xl border border-[#D1D1D6] font-mono text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                />
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.forceDemo}
                onClick={handleToggleDemo}
                className={`w-full min-h-[64px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  settings.forceDemo
                    ? 'bg-[#E8F2FF] border-[#007AFF]'
                    : 'bg-[#F2F2F7] border-[#D1D1D6]'
                }`}
              >
                <div>
                  <div className="text-base font-bold text-[#1C1C1E]">Offline Local Mode</div>
                  <div className="text-sm text-[#636366]">
                    Run fully offline without remote server sync
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#007AFF]">
                  {settings.forceDemo ? 'ON' : 'OFF'}
                </span>
              </button>

              {testResult && (
                <div className="p-4 rounded-2xl bg-[#F2F2F7] text-sm font-mono text-[#1C1C1E]">
                  {testResult}
                </div>
              )}

              <PrimaryButton
                onClick={handleSaveAndTest}
                disabled={testing}
                icon={<RefreshCw size={20} className={testing ? 'animate-spin' : ''} />}
                className="w-full"
              >
                {testing ? 'Checking Link...' : 'Save & Test Gateway'}
              </PrimaryButton>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-2.5">
                <HardDrive size={20} className="text-[#007AFF]" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">Device Storage</h2>
              </div>
              <div className="text-sm text-[#636366] font-mono">
                Device {settings.deviceTag} · 3-Year 2 C.F.R. § 200.334 Retention Active
              </div>
            </Card>
          </div>
        )}

        <SecondaryButton onClick={onBack} className="w-full">
          Done
        </SecondaryButton>
      </div>
    </div>
  );
};
