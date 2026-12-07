import React, { useState, useEffect } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  Eye,
  HardDrive,
  Moon,
  Play,
  RefreshCw,
  Scale,
  Server,
  Sun,
  ZoomIn,
} from 'lucide-react';
import { Card, PrimaryButton, SecondaryButton, StepHeader } from '../components/Common';
import { rescueRepository } from '../data/RescueRepository';
import { settingsStore } from '../data/SettingsStore';
import {
  buildEmbedUrl,
  buildGithubPagesMarkdownSnippet,
  buildIframeSnippet,
  getDefaultHostedUrl,
  sanitizeHostedUrl,
} from '../core/EmbedConfig';
import {
  EmbedStartScreen,
  EmbedThemeOverride,
  FieldLightingCondition,
  FieldUiScale,
  PortfolioEmbedConfig,
} from '../types';

interface SettingsScreenProps {
  onBack: () => void;
  onOpenLegal: () => void;
  onPreviewEmbed: (config: PortfolioEmbedConfig) => void;
}

type SettingsTab = 'DISPLAY' | 'GATEWAY' | 'EMBED';
type SnippetKind = 'HTML' | 'MARKDOWN' | 'URL';

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onOpenLegal,
  onPreviewEmbed,
}) => {
  const [subView, setSubView] = useState<SettingsTab>('DISPLAY');
  const [settings, setSettings] = useState(settingsStore.settings);
  const [urlDraft, setUrlDraft] = useState(settings.baseUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  // Portfolio Embed Studio state
  const [snippetKind, setSnippetKind] = useState<SnippetKind>('HTML');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  useEffect(() => {
    return settingsStore.subscribe(setSettings);
  }, []);

  const embedConfig = settings.portfolioEmbed;
  const isValidHostedUrl = sanitizeHostedUrl(embedConfig.hostedUrl) !== null;

  const updateEmbedConfig = (patch: Partial<PortfolioEmbedConfig>) => {
    settingsStore.update((s) => ({
      ...s,
      portfolioEmbed: {
        ...s.portfolioEmbed,
        ...patch,
      },
    }));
  };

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

  const activeSnippet =
    snippetKind === 'HTML'
      ? buildIframeSnippet(embedConfig)
      : snippetKind === 'MARKDOWN'
      ? buildGithubPagesMarkdownSnippet(embedConfig)
      : buildEmbedUrl(embedConfig);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet);
      setCopiedLabel(
        snippetKind === 'HTML'
          ? 'HTML iframe copied'
          : snippetKind === 'MARKDOWN'
          ? 'GitHub Pages Markdown copied'
          : 'Direct embed URL copied'
      );
      window.setTimeout(() => setCopiedLabel(null), 3000);
    } catch {
      setCopiedLabel('Select and copy the text box above');
      window.setTimeout(() => setCopiedLabel(null), 3000);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="SETTINGS"
        stepTitle="Display, Gateway & Portfolio Embed"
        onBack={onBack}
        backLabel="Done"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-3xl mx-auto w-full space-y-5">
        <div
          className="hig-segmented-control grid grid-cols-3 gap-1"
          role="tablist"
          aria-label="Settings sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'DISPLAY'}
            onClick={() => setSubView('DISPLAY')}
            className={`hig-segment-btn ${subView === 'DISPLAY' ? 'active' : ''}`}
          >
            Display
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'GATEWAY'}
            onClick={() => setSubView('GATEWAY')}
            className={`hig-segment-btn ${subView === 'GATEWAY' ? 'active' : ''}`}
          >
            Gateway
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'EMBED'}
            onClick={() => setSubView('EMBED')}
            className={`hig-segment-btn ${subView === 'EMBED' ? 'active' : ''}`}
          >
            Portfolio Embed
          </button>
        </div>

        {/* TAB 1: DISPLAY & TEXT */}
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

        {/* TAB 2: GATEWAY, STORAGE & GDPR JUMP */}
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
                <h2 className="text-lg font-bold text-[#1C1C1E]">Device Storage &amp; Privacy</h2>
              </div>
              <div className="text-sm text-[#636366] font-mono">
                Device {settings.deviceTag} ·{' '}
                {settings.retentionYears < 1
                  ? '30-Day Demo Retention'
                  : `${settings.retentionYears}-Year Retention Active`}
              </div>
              <button
                type="button"
                onClick={onOpenLegal}
                className="w-full min-h-[64px] p-4 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] border border-[#D1D1D6] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <Scale size={20} className="text-[#007AFF] shrink-0" />
                  <span>
                    <span className="block text-base font-bold text-[#1C1C1E]">
                      Legal, UK/EU GDPR &amp; Data Rights
                    </span>
                    <span className="block text-xs text-[#636366]">
                      Consent toggles, JSON data export &amp; Art. 17 erasure
                    </span>
                  </span>
                </span>
                <ChevronRight size={20} className="text-[#8E8E93] shrink-0" />
              </button>
            </Card>
          </div>
        )}

        {/* TAB 3: GITHUB PAGES PORTFOLIO EMBED STUDIO */}
        {subView === 'EMBED' && (
          <div className="space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Code2 size={22} className="text-[#007AFF]" />
                <div>
                  <h1 className="text-xl font-bold text-[#1C1C1E]">
                    GitHub Pages Portfolio Embed
                  </h1>
                  <p className="text-sm text-[#636366]">
                    Auto-hides the first-visit privacy modal and adds a 1-tap Reset Demo bar for
                    visitors.
                  </p>
                </div>
              </div>

              {/* Hosted URL Input */}
              <div className="space-y-2">
                <label
                  htmlFor="embed-hosted-url"
                  className="block text-sm font-semibold text-[#1C1C1E]"
                >
                  Published App URL
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="embed-hosted-url"
                    type="url"
                    value={embedConfig.hostedUrl}
                    onChange={(e) => updateEmbedConfig({ hostedUrl: e.target.value })}
                    placeholder="https://your-deployed-app.example/"
                    className="flex-1 px-4 rounded-2xl border border-[#D1D1D6] font-mono text-sm text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                  />
                  <SecondaryButton
                    onClick={() => updateEmbedConfig({ hostedUrl: getDefaultHostedUrl() })}
                    className="shrink-0"
                  >
                    Use Current URL
                  </SecondaryButton>
                </div>
                {!isValidHostedUrl && (
                  <p className="text-xs font-semibold text-[#FF3B30]">
                    Enter a valid http:// or https:// URL. Falling back to current origin in code.
                  </p>
                )}
              </div>

              {/* Starting Screen */}
              <div className="space-y-2">
                <div className="text-sm font-semibold text-[#1C1C1E]">Starting Screen</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'map' as EmbedStartScreen, label: 'Tactical Map' },
                      { id: 'launchpad' as EmbedStartScreen, label: 'Launchpad' },
                      { id: 'teams' as EmbedStartScreen, label: 'Teams & Battery' },
                      { id: 'weather' as EmbedStartScreen, label: 'Weather & Cache' },
                      { id: 'plan' as EmbedStartScreen, label: 'Search Plan' },
                      { id: 'missions' as EmbedStartScreen, label: 'Missions' },
                    ] as const
                  ).map((opt) => {
                    const active = embedConfig.startScreen === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateEmbedConfig({ startScreen: opt.id })}
                        className={`min-h-[56px] px-3.5 rounded-2xl border-2 text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? 'border-[#007AFF] bg-[#E8F2FF] text-[#0062CC]'
                            : 'border-[#D1D1D6] bg-[#F2F2F7] text-[#1C1C1E] hover:bg-[#E5E5EA]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme Override & Iframe Height */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="embed-theme-select"
                    className="block text-sm font-semibold text-[#1C1C1E]"
                  >
                    Embed Theme
                  </label>
                  <select
                    id="embed-theme-select"
                    value={embedConfig.themeOverride}
                    onChange={(e) =>
                      updateEmbedConfig({ themeOverride: e.target.value as EmbedThemeOverride })
                    }
                    className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                  >
                    <option value="default">Match Default (Light)</option>
                    <option value="light">Force Daylight Light</option>
                    <option value="dark">Force Night-Vision Dark</option>
                    <option value="contrast">Force High Contrast</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="embed-height-select"
                    className="block text-sm font-semibold text-[#1C1C1E]"
                  >
                    Iframe Container Height
                  </label>
                  <select
                    id="embed-height-select"
                    value={embedConfig.iframeHeight}
                    onChange={(e) =>
                      updateEmbedConfig({
                        iframeHeight: e.target.value as PortfolioEmbedConfig['iframeHeight'],
                      })
                    }
                    className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                  >
                    <option value="640px">Compact (640px)</option>
                    <option value="760px">Recommended (760px)</option>
                    <option value="85vh">Full Viewport (85vh)</option>
                  </select>
                </div>
              </div>

              {/* Embed Feature Toggles */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={embedConfig.showDemoBar}
                  onClick={() => updateEmbedConfig({ showDemoBar: !embedConfig.showDemoBar })}
                  className={`w-full min-h-[60px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    embedConfig.showDemoBar
                      ? 'bg-[#E8F2FF] border-[#007AFF]'
                      : 'bg-[#F2F2F7] border-[#D1D1D6]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-[#1C1C1E]">
                      Show Top Demo &amp; Reset Bar
                    </div>
                    <div className="text-xs text-[#636366]">
                      Gives portfolio visitors a 1-tap Reset Demo and Full Screen link
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#007AFF]">
                    {embedConfig.showDemoBar ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={embedConfig.autoStartGps}
                  onClick={() => updateEmbedConfig({ autoStartGps: !embedConfig.autoStartGps })}
                  className={`w-full min-h-[60px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    embedConfig.autoStartGps
                      ? 'bg-[#E8F2FF] border-[#007AFF]'
                      : 'bg-[#F2F2F7] border-[#D1D1D6]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-[#1C1C1E]">
                      Auto-Start Live GPS Movement
                    </div>
                    <div className="text-xs text-[#636366]">
                      Animates mountain rescue teams immediately inside your portfolio frame
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#007AFF]">
                    {embedConfig.autoStartGps ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </Card>

            {/* Generated Copyable Code Block */}
            <Card className="space-y-4">
              <div
                className="hig-segmented-control grid grid-cols-3 gap-1"
                role="tablist"
                aria-label="Embed code format"
              >
                {(
                  [
                    { id: 'HTML' as SnippetKind, label: 'HTML Iframe' },
                    { id: 'MARKDOWN' as SnippetKind, label: 'GitHub Pages MD' },
                    { id: 'URL' as SnippetKind, label: 'Direct URL' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={snippetKind === item.id}
                    onClick={() => setSnippetKind(item.id)}
                    className={`hig-segment-btn ${snippetKind === item.id ? 'active' : ''}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <pre className="p-4 rounded-2xl bg-[#F2F2F7] border border-[#D1D1D6] text-xs font-mono text-[#1C1C1E] overflow-x-auto whitespace-pre-wrap break-all leading-relaxed select-all">
                {activeSnippet}
              </pre>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <PrimaryButton
                  onClick={handleCopySnippet}
                  icon={copiedLabel ? <Check size={20} /> : <Copy size={20} />}
                  className="w-full"
                >
                  {copiedLabel || 'Copy Embed Code'}
                </PrimaryButton>

                <SecondaryButton
                  onClick={() => onPreviewEmbed(embedConfig)}
                  icon={<Play size={20} />}
                  className="w-full"
                >
                  Preview Embed Mode
                </SecondaryButton>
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
