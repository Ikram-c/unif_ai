import React, { useEffect, useState } from 'react';
import {
  Accessibility,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  FileText,
  Globe,
  Lock,
  Scale,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  Card,
  DangerButton,
  PrimaryButton,
  SecondaryButton,
  StepHeader,
} from '../components/Common';
import { CURRENT_CONSENT_VERSION, settingsStore } from '../data/SettingsStore';
import { rescueRepository } from '../data/RescueRepository';
import { areaPrecacheService } from '../core/AreaPrecacheService';
import { AppSettings } from '../types';

export type LegalTab = 'SAFETY' | 'GDPR' | 'DATA' | 'ACCESSIBILITY';

interface LegalComplianceScreenProps {
  initialTab?: LegalTab;
  onBack: () => void;
  onAfterEraseAll: () => void;
}

export const LegalComplianceScreen: React.FC<LegalComplianceScreenProps> = ({
  initialTab = 'SAFETY',
  onBack,
  onAfterEraseAll,
}) => {
  const [tab, setTab] = useState<LegalTab>(initialTab);
  const [settings, setSettings] = useState<AppSettings>(settingsStore.settings);
  const [confirmErase, setConfirmErase] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cacheMetrics, setCacheMetrics] = useState(() => areaPrecacheService.getCacheMetrics());

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const unsubSettings = settingsStore.subscribe(setSettings);
    const unsubCache = areaPrecacheService.subscribe(() => {
      setCacheMetrics(areaPrecacheService.getCacheMetrics());
    });
    return () => {
      unsubSettings();
      unsubCache();
    };
  }, []);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 5000);
  };

  const handleToggleWeatherConsent = () => {
    const next = !settings.allowExternalWeather;
    settingsStore.update((s) => ({
      ...s,
      allowExternalWeather: next,
      legalAcknowledgedAtUtc: s.legalAcknowledgedAtUtc || new Date().toISOString(),
    }));
    flashStatus(
      next
        ? 'External Open-Meteo weather sync enabled.'
        : 'External weather sync disabled. Using offline weather models only.'
    );
  };

  const handleToggleTileConsent = () => {
    const next = !settings.allowExternalTilePrecache;
    settingsStore.update((s) => ({
      ...s,
      allowExternalTilePrecache: next,
      legalAcknowledgedAtUtc: s.legalAcknowledgedAtUtc || new Date().toISOString(),
    }));
    flashStatus(
      next
        ? 'Background OpenStreetMap tile pre-caching enabled.'
        : 'Background map tile pre-caching disabled.'
    );
  };

  const handleSetRetention = (years: number) => {
    settingsStore.update((s) => ({ ...s, retentionYears: years }));
    flashStatus(
      years < 1
        ? 'Local retention window set to 30 days (demo mode).'
        : `Local retention window set to ${years} year${years > 1 ? 's' : ''}.`
    );
  };

  const handleExportAllData = () => {
    const payload = {
      export_standard: 'UK GDPR & EU GDPR Art. 15 / Art. 20 Data Portability Package',
      exported_at_utc: new Date().toISOString(),
      policy_version: settings.consentVersion || CURRENT_CONSENT_VERSION,
      consent_record: {
        legal_acknowledged_at_utc: settings.legalAcknowledgedAtUtc,
        essential_local_storage: true,
        allow_external_weather_open_meteo: settings.allowExternalWeather,
        allow_external_map_tile_precache_osm: settings.allowExternalTilePrecache,
        offline_local_mode: settings.forceDemo,
        retention_years: settings.retentionYears,
      },
      device_settings: {
        device_tag: settings.deviceTag,
        time_zone: settings.timeZone,
        ui_scale: settings.uiScale,
        lighting_condition: settings.lightingCondition,
        active_map_pack: settings.activeMapPack,
      },
      local_cache_summary: {
        cached_weather_sectors: cacheMetrics.weatherSectors,
        cached_memory_tiles: cacheMetrics.memoryTiles,
      },
      missions_and_audit_logs: rescueRepository.allRescues,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AberTech_SAR_GDPR_Data_Export_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flashStatus('Full GDPR JSON data export downloaded.');
  };

  const handleConfirmEraseAll = async () => {
    await areaPrecacheService.clearAllCaches();
    rescueRepository.eraseAllLocalMissions();
    settingsStore.resetAllForErasure();
    setConfirmErase(false);
    setCacheMetrics(areaPrecacheService.getCacheMetrics());
    onAfterEraseAll();
    flashStatus('All locally stored mission records, preferences, and map caches have been erased.');
  };

  const missionCount = rescueRepository.allRescues.length;
  const acknowledgedLabel = settings.legalAcknowledgedAtUtc
    ? new Date(settings.legalAcknowledgedAtUtc).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
    : 'Not yet acknowledged';

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#F2F2F7] overflow-y-auto hig-scroll-view">
      <StepHeader
        stepNumber="LEGAL & GDPR"
        stepTitle="Privacy, Safety & Data Rights"
        onBack={onBack}
        backLabel="Back"
      />

      <div className="p-4 sm:p-6 pb-10 hig-safe-area max-w-4xl mx-auto w-full space-y-5">
        {/* 4 Calm Glove-Ready Section Tabs */}
        <div
          className="hig-segmented-control grid grid-cols-2 sm:grid-cols-4 gap-1"
          role="tablist"
          aria-label="Legal and GDPR sections"
        >
          {(
            [
              { id: 'SAFETY' as LegalTab, label: 'Safety & Terms' },
              { id: 'GDPR' as LegalTab, label: 'GDPR Privacy' },
              { id: 'DATA' as LegalTab, label: 'Your Data' },
              { id: 'ACCESSIBILITY' as LegalTab, label: 'Accessibility' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`hig-segment-btn ${tab === item.id ? 'active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-[#E8F2FF] border border-[#007AFF]/30 text-sm font-semibold text-[#0062CC] flex items-center gap-3"
          >
            <CheckCircle2 size={20} className="shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* TAB 1: EMERGENCY LIFE-SAFETY DISCLAIMER, TERMS & ATTRIBUTIONS */}
        {tab === 'SAFETY' && (
          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <AlertTriangle size={24} className="text-[#FF9500] shrink-0" />
                <h1 className="text-xl font-bold text-[#1C1C1E]">
                  Emergency Life-Safety Disclaimer
                </h1>
              </div>
              <p className="text-sm text-[#3A3A3C] leading-relaxed">
                AberTech Mountain Rescue is a tactical search-planning decision-support and
                demonstration tool. It is <strong>not</strong> a certified emergency dispatch
                service, primary lifesaving communication channel, or substitute for professional
                Mountain Rescue incident command.
              </p>
              <div className="divide-y divide-[#D1D1D6] text-sm text-[#3A3A3C]">
                <div className="py-3">
                  <strong className="text-[#1C1C1E]">Emergency Services First:</strong> In any real
                  UK or EU emergency, immediately contact official emergency services via{' '}
                  <span className="font-mono font-bold text-[#1C1C1E]">999</span> or{' '}
                  <span className="font-mono font-bold text-[#1C1C1E]">112</span> (ask for Police,
                  then Mountain Rescue).
                </div>
                <div className="py-3">
                  <strong className="text-[#1C1C1E]">Model &amp; Telemetry Limits:</strong>{' '}
                  Probability rings, H3 hex scores, weather viability thresholds, and simulated GPS
                  tracks are approximate planning aids. Weather conditions, terrain hazards, and
                  battery reserves must be independently verified in the field.
                </div>
                <div className="py-3">
                  <strong className="text-[#1C1C1E]">Human-in-the-Loop Requirement:</strong> All
                  automated UAV/thermal anomalies are strictly unverified candidates until physically
                  confirmed by a trained ground team and Incident Commander.
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <Scale size={22} className="text-[#007AFF] shrink-0" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">Terms of Use</h2>
              </div>
              <div className="text-xs font-mono text-[#636366]">
                Version {CURRENT_CONSENT_VERSION} · Effective December 2026 · Jurisdiction: England
                &amp; Wales
              </div>
              <p className="text-sm text-[#3A3A3C] leading-relaxed">
                This software is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo;
                basis for operational prototyping, search-planning evaluation, and portfolio
                demonstration. Operators are solely responsible for verifying mission data,
                maintaining certified backup navigation (Ordnance Survey paper maps, compass, VHF
                radio), and ensuring compliance with agency Standard Operating Procedures. Nothing
                in these terms excludes or limits liability where unlawful under UK or EU consumer
                and statutory law.
              </p>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <FileText size={22} className="text-[#5856D6] shrink-0" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">
                  Map Data &amp; Open-Source Attribution
                </h2>
              </div>
              <div className="divide-y divide-[#D1D1D6] text-sm">
                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="font-semibold text-[#1C1C1E]">OpenStreetMap Basemap</span>
                  <span className="text-[#636366]">© OpenStreetMap contributors · ODbL 1.0</span>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="font-semibold text-[#1C1C1E]">Open-Meteo Weather API</span>
                  <span className="text-[#636366]">Forecast telemetry · CC BY 4.0</span>
                </div>
                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="font-semibold text-[#1C1C1E]">Leaflet &amp; Lucide Icons</span>
                  <span className="text-[#636366]">BSD-2-Clause · ISC License</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 2: UK GDPR & EU GDPR PRIVACY NOTICE */}
        {tab === 'GDPR' && (
          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <Lock size={24} className="text-[#34C759] shrink-0" />
                <h1 className="text-xl font-bold text-[#1C1C1E]">
                  UK GDPR &amp; EU GDPR Privacy Notice
                </h1>
              </div>
              <div className="text-xs font-mono text-[#636366]">
                UK GDPR · Data Protection Act 2018 · Regulation (EU) 2016/679 · Zero Ad Trackers
              </div>
              <p className="text-sm text-[#3A3A3C] leading-relaxed">
                AberTech Mountain Rescue is architected as a <strong>local-first</strong>{' '}
                application. Mission records, commander sign-offs, field observations, and display
                preferences are stored strictly in your browser&rsquo;s on-device storage. We do not
                set advertising cookies, run behavioral analytics, or sell personal data.
              </p>
            </Card>

            <Card className="space-y-3">
              <h2 className="text-lg font-bold text-[#1C1C1E]">
                Lawful Bases &amp; Special Category Data
              </h2>
              <div className="divide-y divide-[#D1D1D6] text-sm text-[#3A3A3C]">
                <div className="py-3 space-y-1">
                  <div className="font-bold text-[#1C1C1E]">
                    Vital Interests — Art. 6(1)(d) &amp; Art. 9(2)(c)
                  </div>
                  <p>
                    During live missing-person operations, location coordinates and subject mobility
                    context may be processed where necessary to protect the vital interests of a
                    data subject.
                  </p>
                </div>
                <div className="py-3 space-y-1">
                  <div className="font-bold text-[#1C1C1E]">
                    Public Task &amp; Statutory Retention — Art. 6(1)(c) / Art. 6(1)(e)
                  </div>
                  <p>
                    Timestamped audit trails support post-incident review and 3-year record
                    retention (2 C.F.R. § 200.334 / agency statutory archives) when configured by an
                    authorized rescue organization.
                  </p>
                </div>
                <div className="py-3 space-y-1">
                  <div className="font-bold text-[#1C1C1E]">Consent — Art. 6(1)(a) &amp; PECR</div>
                  <p>
                    Optional outbound requests for live weather (Open-Meteo) and map tile
                    pre-caching (OpenStreetMap) are controlled directly in the{' '}
                    <strong>Your Data</strong> tab and may be withdrawn at any time.
                  </p>
                </div>
                <div className="py-3 space-y-1">
                  <div className="font-bold text-[#1C1C1E]">Data Minimization Best Practice</div>
                  <p>
                    Operators should use pseudonymised references (such as{' '}
                    <span className="font-mono font-semibold text-[#1C1C1E]">Subject S-01</span> and{' '}
                    <span className="font-mono font-semibold text-[#1C1C1E]">C-01</span>) rather
                    than full civilian identities whenever entering mission logs.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <Globe size={22} className="text-[#007AFF] shrink-0" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">
                  External Endpoints &amp; Supervisory Authorities
                </h2>
              </div>
              <div className="divide-y divide-[#D1D1D6] text-sm text-[#3A3A3C]">
                <div className="py-3">
                  <strong className="text-[#1C1C1E]">OpenStreetMap Tile Servers:</strong> Receives
                  standard HTTP tile coordinates and IP metadata only when map viewing or tile
                  pre-caching is enabled.
                </div>
                <div className="py-3">
                  <strong className="text-[#1C1C1E]">Open-Meteo Weather API:</strong> Receives
                  rounded WGS84 search area coordinates only (zero names or mission IDs) when
                  External Weather Sync is enabled.
                </div>
                <div className="py-3">
                  <strong className="text-[#1C1C1E]">Data Controller &amp; Complaints:</strong> The
                  deploying rescue unit or site operator acts as Data Controller for locally entered
                  records. You have the right to lodge a complaint with the{' '}
                  <strong className="text-[#1C1C1E]">
                    UK Information Commissioner&rsquo;s Office (ICO)
                  </strong>{' '}
                  or your local EU Data Protection Authority.
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: INTERACTIVE GDPR DATA RIGHTS & CONSENT CONTROLS */}
        {tab === 'DATA' && (
          <div className="space-y-4">
            <Card className="space-y-4">
              <div className="flex items-center gap-3">
                <Database size={22} className="text-[#007AFF] shrink-0" />
                <div>
                  <h1 className="text-xl font-bold text-[#1C1C1E]">On-Device Data Summary</h1>
                  <p className="text-sm text-[#636366]">
                    Live snapshot of records currently stored in this browser
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#D1D1D6] text-sm">
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Stored Missions</span>
                  <span className="font-mono font-bold text-[#1C1C1E] tabular-nums">
                    {missionCount} records
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Pre-Cached Weather Sectors</span>
                  <span className="font-mono font-bold text-[#1C1C1E] tabular-nums">
                    {cacheMetrics.weatherSectors} sectors
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#636366]">Notice Acknowledged</span>
                  <span className="font-mono font-semibold text-[#1C1C1E] tabular-nums">
                    {acknowledgedLabel}
                  </span>
                </div>
              </div>
            </Card>

            {/* Granular Consent Switches */}
            <Card className="space-y-3">
              <h2 className="text-lg font-bold text-[#1C1C1E]">
                Consent &amp; Network Preferences
              </h2>

              <div className="min-h-[64px] p-4 rounded-2xl border border-[#D1D1D6] bg-[#F2F2F7] flex items-center justify-between gap-4">
                <div>
                  <div className="text-base font-bold text-[#1C1C1E]">
                    Essential Local Storage
                  </div>
                  <div className="text-sm text-[#636366]">
                    Required to save mission plans, display contrast, and consent choices
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#34C759] shrink-0">
                  REQUIRED
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.allowExternalWeather}
                onClick={handleToggleWeatherConsent}
                className={`w-full min-h-[64px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                  settings.allowExternalWeather
                    ? 'bg-[#E8F2FF] border-[#007AFF]'
                    : 'bg-[#F2F2F7] border-[#D1D1D6]'
                }`}
              >
                <div>
                  <div className="text-base font-bold text-[#1C1C1E]">
                    External Weather Sync (Open-Meteo)
                  </div>
                  <div className="text-sm text-[#636366]">
                    Send search coordinates only to fetch live regional wind &amp; rain telemetry
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#007AFF] shrink-0">
                  {settings.allowExternalWeather ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={settings.allowExternalTilePrecache}
                onClick={handleToggleTileConsent}
                className={`w-full min-h-[64px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-4 transition-all cursor-pointer ${
                  settings.allowExternalTilePrecache
                    ? 'bg-[#E8F2FF] border-[#007AFF]'
                    : 'bg-[#F2F2F7] border-[#D1D1D6]'
                }`}
              >
                <div>
                  <div className="text-base font-bold text-[#1C1C1E]">
                    Background Map Tile Pre-Caching (OSM)
                  </div>
                  <div className="text-sm text-[#636366]">
                    Pre-download Z11–Z14 OpenStreetMap tiles for offline area coverage
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#007AFF] shrink-0">
                  {settings.allowExternalTilePrecache ? 'ON' : 'OFF'}
                </span>
              </button>
            </Card>

            {/* Retention Window Selector */}
            <Card className="space-y-3">
              <h2 className="text-lg font-bold text-[#1C1C1E]">Local Audit Retention Window</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { years: 0.08, title: '30 Days', sub: 'Training / demo' },
                  { years: 1, title: '1 Year', sub: 'Standard review' },
                  { years: 3, title: '3 Years', sub: '2 C.F.R. § 200.334' },
                ].map((opt) => {
                  const active = Math.abs(settings.retentionYears - opt.years) < 0.05;
                  return (
                    <button
                      key={opt.title}
                      type="button"
                      onClick={() => handleSetRetention(opt.years)}
                      className={`min-h-[64px] p-4 rounded-2xl border-2 text-left flex flex-col justify-center gap-0.5 transition-all cursor-pointer ${
                        active
                          ? 'border-[#007AFF] bg-[#E8F2FF] text-[#0062CC]'
                          : 'border-[#D1D1D6] bg-[#F2F2F7] text-[#1C1C1E] hover:bg-[#E5E5EA]'
                      }`}
                    >
                      <span className="text-base font-bold">{opt.title}</span>
                      <span className="text-xs text-[#636366]">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Art. 15/20 Portability & Art. 17 Erasure */}
            <Card className="space-y-4">
              <h2 className="text-lg font-bold text-[#1C1C1E]">
                Exercise Your Statutory Rights (Art. 15, 17 &amp; 20)
              </h2>

              <PrimaryButton
                onClick={handleExportAllData}
                icon={<Download size={20} />}
                className="w-full"
              >
                Export All Stored Data (JSON)
              </PrimaryButton>

              {!confirmErase ? (
                <DangerButton
                  onClick={() => setConfirmErase(true)}
                  icon={<Trash2 size={20} />}
                  className="w-full"
                >
                  Erase All Local Data (Art. 17)
                </DangerButton>
              ) : (
                <div className="p-4 rounded-2xl border-2 border-[#FF3B30] bg-[#FFF2F1] space-y-3">
                  <div className="text-sm font-bold text-[#1C1C1E]">
                    Confirm Permanent Local Erasure?
                  </div>
                  <p className="text-sm text-[#3A3A3C]">
                    This permanently clears all mission logs, audit events, privacy preferences,
                    cached weather grids, and downloaded map tiles from this browser.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <SecondaryButton onClick={() => setConfirmErase(false)} className="w-full">
                      Cancel
                    </SecondaryButton>
                    <DangerButton
                      onClick={handleConfirmEraseAll}
                      icon={<Trash2 size={20} />}
                      className="w-full"
                    >
                      Confirm Wipe Now
                    </DangerButton>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* TAB 4: ACCESSIBILITY & SECURITY STATEMENT */}
        {tab === 'ACCESSIBILITY' && (
          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <Accessibility size={24} className="text-[#007AFF] shrink-0" />
                <h1 className="text-xl font-bold text-[#1C1C1E]">Accessibility Statement</h1>
              </div>
              <p className="text-sm text-[#3A3A3C] leading-relaxed">
                Designed in alignment with WCAG 2.1 Level AA and the UK Public Sector Bodies
                (Websites and Mobile Applications) Accessibility Regulations 2018 for high-stress,
                foul-weather field usability.
              </p>
              <div className="divide-y divide-[#D1D1D6] text-sm">
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">Minimum Glove Touch Targets</span>
                  <span className="font-mono font-bold text-[#1C1C1E]">56–64 px everywhere</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">Contrast &amp; Lighting Profiles</span>
                  <span className="font-semibold text-[#1C1C1E]">
                    Daylight · High Contrast · Night-Vision
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">Dynamic Typography Scaling</span>
                  <span className="font-mono font-bold text-[#1C1C1E]">100% · 115% · 130%</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <span className="text-[#3A3A3C]">State Signaling</span>
                  <span className="font-semibold text-[#1C1C1E]">
                    Text &amp; icon paired (never color-only)
                  </span>
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <ShieldCheck size={24} className="text-[#34C759] shrink-0" />
                <h2 className="text-lg font-bold text-[#1C1C1E]">
                  Security &amp; Embedded Demo Safeguards
                </h2>
              </div>
              <p className="text-sm text-[#3A3A3C] leading-relaxed">
                All mission state remains isolated inside browser storage without third-party
                tracking scripts or hardcoded credentials. Portfolio embed parameters are strictly
                validated against allowlisted view identifiers and{' '}
                <span className="font-mono text-xs">https:</span>/<span className="font-mono text-xs">http:</span>{' '}
                origins, with <span className="font-mono text-xs">referrerpolicy=&quot;no-referrer&quot;</span>{' '}
                enabled by default on generated iframe embeds.
              </p>
            </Card>
          </div>
        )}

        <div className="pt-2">
          <SecondaryButton
            onClick={onBack}
            icon={<ArrowLeft size={20} />}
            className="w-full sm:w-auto"
          >
            Back
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
};
