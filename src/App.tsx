import React, { useState, useEffect } from 'react';
import {
  Layers,
  Compass,
  Camera,
  FileText,
  Settings as SettingsIcon,
  X,
  Home,
  Users,
  CloudRain,
  ClipboardList,
  Map as MapIcon,
  BookOpen,
  Loader2,
  Scale,
} from 'lucide-react';
import {
  AberTechBrand,
  ActiveOpTab,
  DualStatusHeader,
  MobileBottomNav,
  PrimaryButton,
  SecondaryButton,
} from './components/Common';
import { ConsentDisclaimerModal } from './components/ConsentDisclaimerModal';
import { PortfolioEmbedBar } from './components/PortfolioEmbedBar';
import { LandingPage } from './screens/LandingPage';
import { FieldGuideScreen } from './screens/FieldGuideScreen';
import { LegalComplianceScreen, LegalTab } from './screens/LegalComplianceScreen';
import { MissionsScreen } from './screens/MissionsScreen';
import { NewIncidentScreen } from './screens/NewIncidentScreen';
import { LastKnownLocationScreen } from './screens/LastKnownLocationScreen';
import { SubjectLastSeenScreen } from './screens/SubjectLastSeenScreen';
import { SearchPlanScreen } from './screens/SearchPlanScreen';
import { ResourcesReviewScreen } from './screens/ResourcesReviewScreen';
import { ActiveMapScreen } from './screens/ActiveMapScreen';
import { ActiveTeamsScreen } from './screens/ActiveTeamsScreen';
import { ActiveWeatherScreen } from './screens/ActiveWeatherScreen';
import { ActiveLogScreen } from './screens/ActiveLogScreen';
import { EvidenceReviewScreen } from './screens/EvidenceReviewScreen';
import { CloseMissionScreen } from './screens/CloseMissionScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import {
  EmbedStartScreen,
  GeoPosition,
  MissionClosure,
  PortfolioEmbedConfig,
  Rescue,
  SubjectProfile,
  TravelMode,
} from './types';
import { rescueRepository } from './data/RescueRepository';
import {
  applyFieldErgonomicsToDOM,
  CURRENT_CONSENT_VERSION,
  settingsStore,
} from './data/SettingsStore';
import { areaPrecacheService } from './core/AreaPrecacheService';
import { TimeFormat } from './core/TimeFormat';
import {
  ActiveEmbedRuntime,
  getDefaultHostedUrl,
  parseEmbedRuntimeFromUrl,
} from './core/EmbedConfig';
import { useActiveOperationState } from './hooks/useActiveOperationState';

function resolveStartRoute(start: EmbedStartScreen): {
  isLanding: boolean;
  step: number;
  opTab: ActiveOpTab;
} {
  switch (start) {
    case 'map':
      return { isLanding: false, step: 7, opTab: 'MAP' };
    case 'teams':
      return { isLanding: false, step: 7, opTab: 'TEAMS' };
    case 'weather':
      return { isLanding: false, step: 7, opTab: 'WEATHER' };
    case 'log':
      return { isLanding: false, step: 7, opTab: 'LOG' };
    case 'plan':
      return { isLanding: false, step: 5, opTab: 'MAP' };
    case 'missions':
      return { isLanding: false, step: 1, opTab: 'MAP' };
    case 'launchpad':
    default:
      return { isLanding: true, step: 7, opTab: 'MAP' };
  }
}

export const App: React.FC = () => {
  const [embedRuntime, setEmbedRuntime] = useState<ActiveEmbedRuntime>(() =>
    parseEmbedRuntimeFromUrl()
  );
  const initialRoute = resolveStartRoute(embedRuntime.startScreen);

  const [rescues, setRescues] = useState<Rescue[]>(rescueRepository.allRescues);
  const [selectedRescueId, setSelectedRescueId] = useState<string>('SAR-026');
  const [currentStep, setCurrentStep] = useState<number>(initialRoute.step);
  const [activeOpTab, setActiveOpTab] = useState<ActiveOpTab>(initialRoute.opTab);
  const [isLandingPage, setIsLandingPage] = useState<boolean>(
    embedRuntime.isEmbedded ? initialRoute.isLanding : true
  );
  const [showFieldGuide, setShowFieldGuide] = useState<boolean>(false);
  const [showLegal, setShowLegal] = useState<boolean>(false);
  const [legalInitialTab, setLegalInitialTab] = useState<LegalTab>('SAFETY');
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showLogObservationModal, setShowLogObservationModal] = useState<boolean>(false);
  const [isBuildingModel, setIsBuildingModel] = useState<boolean>(false);
  const [appSettings, setAppSettings] = useState(settingsStore.settings);

  // New incident draft setup wizard state
  const [wizardDraft, setWizardDraft] = useState({
    mission_name: 'Bannau Brycheiniog',
    mission_reference: 'SAR-027',
    agency: 'Upland SAR',
    commander_reference: 'C-01',
    subject_reference: 'Subject S-02',
    pin: { lat: 51.8685, lon: -3.48 },
    location_label: 'Storey Arms, Bannau Brycheiniog',
    uncertainty_m: 100,
    travel_mode: 'ON_FOOT' as TravelMode,
    date: '2026-10-27',
    time: '09:30',
    terrain_type: 'Moorland / upland paths',
    subject_context: 'S-02 · separated on summit track',
    subject: {
      name: 'Walker',
      age: 38,
      fitness: 'MEDIUM' as const,
      experience: 'INTERMEDIATE' as const,
      clothing: 'Red waterproof shell',
      notes: 'No bivvy equipment reported',
    },
  });

  // Observation modal state
  const [obsNote, setObsNote] = useState('');
  const [obsSector, setObsSector] = useState('Sector A (Alpha)');

  useEffect(() => {
    return rescueRepository.subscribeRescues((list) => {
      setRescues(list);
      if (list.length > 0 && !list.find((r) => r.id === selectedRescueId)) {
        setSelectedRescueId(list[0].id);
      }
    });
  }, [selectedRescueId]);

  useEffect(() => {
    return settingsStore.subscribe(setAppSettings);
  }, []);

  // Apply embed theme override cleanly when running in embedded mode
  useEffect(() => {
    if (!embedRuntime.isEmbedded || embedRuntime.themeOverride === 'default') {
      applyFieldErgonomicsToDOM(settingsStore.settings);
      return;
    }
    const lighting =
      embedRuntime.themeOverride === 'dark'
        ? 'night-vision'
        : embedRuntime.themeOverride === 'contrast'
        ? 'poor-light-hivis'
        : 'daylight-field';
    applyFieldErgonomicsToDOM({
      ...settingsStore.settings,
      lightingCondition: lighting,
      darkMode: lighting === 'night-vision',
    });
  }, [embedRuntime.isEmbedded, embedRuntime.themeOverride, appSettings]);

  const currentRescue = rescues.find((r) => r.id === selectedRescueId) || rescues[0];
  const activeOp = useActiveOperationState(currentRescue, {
    initialLiveTracking: embedRuntime.isEmbedded ? embedRuntime.autoStartGps : true,
  });

  const navigateToStep = (step: number, opTab?: ActiveOpTab) => {
    setIsLandingPage(false);
    setShowFieldGuide(false);
    setShowLegal(false);
    setShowSettings(false);
    setCurrentStep(step);
    if (opTab) setActiveOpTab(opTab);
  };

  const openLegalHub = (initialTab: LegalTab = 'SAFETY') => {
    setIsLandingPage(false);
    setShowFieldGuide(false);
    setShowSettings(false);
    setLegalInitialTab(initialTab);
    setShowLegal(true);
  };

  const handleAcceptAllConsent = () => {
    settingsStore.update((s) => ({
      ...s,
      legalAcknowledgedAtUtc: new Date().toISOString(),
      consentVersion: CURRENT_CONSENT_VERSION,
      allowExternalWeather: true,
      allowExternalTilePrecache: true,
    }));
  };

  const handleAcceptEssentialOnly = () => {
    settingsStore.update((s) => ({
      ...s,
      legalAcknowledgedAtUtc: new Date().toISOString(),
      consentVersion: CURRENT_CONSENT_VERSION,
      allowExternalWeather: false,
      allowExternalTilePrecache: false,
      forceDemo: true,
    }));
  };

  const handleResetDemo = () => {
    const fresh = rescueRepository.resetDemoRescues();
    const target = fresh.find((r) => r.id === 'SAR-026') || fresh[0];
    if (target) {
      setSelectedRescueId(target.id);
    }
    activeOp.resetDemoState(target);
    const route = resolveStartRoute(embedRuntime.startScreen);
    setShowSettings(false);
    setShowFieldGuide(false);
    setShowLegal(false);
    setIsLandingPage(route.isLanding);
    setCurrentStep(route.step);
    setActiveOpTab(route.opTab);
  };

  const handlePreviewEmbed = (config: PortfolioEmbedConfig) => {
    const nextRuntime: ActiveEmbedRuntime = {
      isEmbedded: true,
      isPreviewOverride: true,
      startScreen: config.startScreen,
      themeOverride: config.themeOverride,
      showDemoBar: config.showDemoBar,
      autoStartGps: config.autoStartGps,
    };
    setEmbedRuntime(nextRuntime);
    activeOp.setIsLiveTracking(config.autoStartGps);
    const route = resolveStartRoute(config.startScreen);
    setShowSettings(false);
    setShowFieldGuide(false);
    setShowLegal(false);
    setIsLandingPage(route.isLanding);
    setCurrentStep(route.step);
    setActiveOpTab(route.opTab);
  };

  const handleExitEmbedPreview = () => {
    setEmbedRuntime(parseEmbedRuntimeFromUrl());
    setShowSettings(true);
  };

  const handleOpenRescue = (id: string) => {
    setSelectedRescueId(id);
    const rescue = rescues.find((r) => r.id === id);
    if (rescue?.status === 'COMPLETED') {
      navigateToStep(9);
    } else {
      navigateToStep(7, 'MAP');
    }
  };

  const handleOpenAudit = (id: string) => {
    setSelectedRescueId(id);
    navigateToStep(9);
  };

  const handleNewIncident = () => {
    const nextRefNum = rescues.length + 26;
    setWizardDraft((prev) => ({
      ...prev,
      mission_reference: `SAR-0${nextRefNum}`,
    }));
    navigateToStep(2);
  };

  const handleStep2Next = (values: {
    mission_name: string;
    mission_reference: string;
    agency: string;
    commander_reference: string;
    subject_reference: string;
  }) => {
    setWizardDraft((prev) => ({ ...prev, ...values }));
    navigateToStep(3);
  };

  const handleStep3Next = (pin: GeoPosition, label: string, uncertainty: number) => {
    setWizardDraft((prev) => ({
      ...prev,
      pin,
      location_label: label,
      uncertainty_m: uncertainty,
    }));
    navigateToStep(4);
  };

  const handleStep4Build = async (params: {
    travelMode: TravelMode;
    date: string;
    time: string;
    subject: SubjectProfile;
    terrain_type: string;
    subject_context: string;
  }) => {
    setIsBuildingModel(true);

    try {
      const [year, month, day] = params.date.split('-').map((v) => parseInt(v, 10));
      const [hour, min] = params.time.split(':').map((v) => parseInt(v, 10));
      const lastSeenDate = new Date(Date.UTC(year, month - 1, day, hour, min));
      const now = new Date();

      const newRescue: Rescue = {
        id: wizardDraft.mission_reference,
        mission_name: wizardDraft.mission_name,
        mission_reference: wizardDraft.mission_reference,
        agency: wizardDraft.agency,
        commander_reference: wizardDraft.commander_reference,
        subject_reference: wizardDraft.subject_reference,
        status: 'ONGOING',
        created_at_utc: TimeFormat.format(now),
        last_known_location: wizardDraft.pin,
        location_label: wizardDraft.location_label,
        travel_mode: params.travelMode,
        last_seen_utc: TimeFormat.format(lastSeenDate),
        time_zone: settingsStore.settings.timeZone || 'UTC',
        terrain_type: params.terrain_type,
        subject_context: params.subject_context,
        reported_uncertainty_m: wizardDraft.uncertainty_m,
        assumptions_reviewed: false,
        radio_allocations_confirmed: false,
        subject: params.subject,
        allocated_teams: [
          {
            id: 'alpha',
            name: 'Alpha',
            personnel: 8,
            sector: 'Sector A · northern path',
            task: 'Northern path sweep',
            status: 'In progress',
            radio_check: 'Just now',
          },
          {
            id: 'bravo',
            name: 'Bravo',
            personnel: 6,
            sector: 'Sector B · southern drainage',
            task: 'Drainage search',
            status: 'In progress',
            radio_check: 'Just now',
          },
        ],
        evidence_candidates: [
          {
            id: 'C-01',
            source: 'UAV',
            platform_id: 'UAV-01',
            frame_ref: 'F0184',
            captured_at_utc: now.toISOString(),
            position: {
              lat: wizardDraft.pin.lat + 0.0035,
              lon: wizardDraft.pin.lon + 0.0105,
            },
            distance_from_lkp_km: 0.82,
            bearing_from_lkp: 'NE',
            description: 'Ambiguous object beside trail. Visual anomaly flagged by detector.',
            status: 'unverified',
            reviewer: wizardDraft.commander_reference,
          },
        ],
        audit_events: [
          {
            time_utc: params.time,
            title: `Last seen near ${wizardDraft.location_label}`,
            details: `Witness uncertainty: ±${wizardDraft.uncertainty_m}m`,
            timestamp: lastSeenDate.toISOString(),
          },
          {
            time_utc: `${String(now.getUTCHours()).padStart(2, '0')}:${String(
              now.getUTCMinutes()
            ).padStart(2, '0')}`,
            title: 'Search plan v1 computed',
            details: `${params.travelMode} · ${params.terrain_type}`,
            timestamp: now.toISOString(),
          },
        ],
        closure: null,
      };

      const planned = await rescueRepository.runModel(newRescue, now);
      setSelectedRescueId(planned.id);
      setIsBuildingModel(false);
      navigateToStep(5);
    } catch {
      setIsBuildingModel(false);
    }
  };

  const handleConfirmAndStart = async () => {
    if (!currentRescue) return;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(
      now.getUTCMinutes()
    ).padStart(2, '0')}`;

    const updated: Rescue = {
      ...currentRescue,
      assumptions_reviewed: true,
      radio_allocations_confirmed: true,
      audit_events: [
        ...(currentRescue.audit_events || []),
        {
          time_utc: timeStr,
          title: 'Commander confirmed allocations & pre-cached search area',
          details: `${currentRescue.commander_reference} · Alpha 8 (Ch 1) / Bravo 6 (Ch 2) · Z11-Z14 tiles & weather pre-cached`,
          timestamp: now.toISOString(),
        },
      ],
    };

    areaPrecacheService.triggerAreaPrecache(updated, {
      triggeredFrom: 'Search Plan → Active Operation Transition',
    });
    await rescueRepository.save(updated);
    navigateToStep(7, 'MAP');
  };

  const handleVerifyCandidate = async (candidateId: string, assignedTeam: string) => {
    if (!currentRescue) return;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(
      now.getUTCMinutes()
    ).padStart(2, '0')}`;

    const updatedCandidates = (currentRescue.evidence_candidates || []).map((c) =>
      c.id === candidateId
        ? {
            ...c,
            status: 'marked_for_field_verification' as const,
            assigned_team: assignedTeam,
          }
        : c
    );

    const updated: Rescue = {
      ...currentRescue,
      evidence_candidates: updatedCandidates,
      audit_events: [
        ...(currentRescue.audit_events || []),
        {
          time_utc: timeStr,
          title: `Candidate ${candidateId} tasked for verification`,
          details: `Assigned to Team ${assignedTeam} for ground physical check`,
          timestamp: now.toISOString(),
        },
      ],
    };

    await rescueRepository.save(updated);
  };

  const handleRejectCandidate = async (candidateId: string, reason: string) => {
    if (!currentRescue) return;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(
      now.getUTCMinutes()
    ).padStart(2, '0')}`;

    const updatedCandidates = (currentRescue.evidence_candidates || []).map((c) =>
      c.id === candidateId ? { ...c, status: 'rejected' as const } : c
    );

    const updated: Rescue = {
      ...currentRescue,
      evidence_candidates: updatedCandidates,
      audit_events: [
        ...(currentRescue.audit_events || []),
        {
          time_utc: timeStr,
          title: `Candidate ${candidateId} rejected`,
          details: `Marked false positive: ${reason}`,
          timestamp: now.toISOString(),
        },
      ],
    };

    await rescueRepository.save(updated);
  };

  const handleFinalizeClose = async (closure: MissionClosure) => {
    if (!currentRescue) return;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(
      now.getUTCMinutes()
    ).padStart(2, '0')}`;

    const updated: Rescue = {
      ...currentRescue,
      status: 'COMPLETED',
      closure,
      audit_events: [
        ...(currentRescue.audit_events || []),
        {
          time_utc: timeStr,
          title: 'Mission closed and sealed',
          details: `${closure.outcome} · Reconciled by ${closure.closed_by}`,
          timestamp: now.toISOString(),
        },
      ],
    };

    await rescueRepository.save(updated);
  };

  const handleReopenMission = async () => {
    if (!currentRescue) return;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(
      now.getUTCMinutes()
    ).padStart(2, '0')}`;

    const updated: Rescue = {
      ...currentRescue,
      status: 'ONGOING',
      closure: null,
      audit_events: [
        ...(currentRescue.audit_events || []),
        {
          time_utc: timeStr,
          title: 'Mission reopened',
          details: `Reopened by ${currentRescue.commander_reference}`,
          timestamp: now.toISOString(),
        },
      ],
    };

    await rescueRepository.save(updated);
    navigateToStep(7, 'MAP');
  };

  const handleSaveObservation = async () => {
    if (!currentRescue || !obsNote.trim()) return;
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, '0')}:${String(
      now.getUTCMinutes()
    ).padStart(2, '0')}`;

    const updated: Rescue = {
      ...currentRescue,
      audit_events: [
        ...(currentRescue.audit_events || []),
        {
          time_utc: timeStr,
          title: `Observation (${obsSector})`,
          details: obsNote.trim(),
          timestamp: now.toISOString(),
        },
      ],
    };

    await rescueRepository.save(updated);
    setObsNote('');
    setShowLogObservationModal(false);
    activeOp.showToast('Observation recorded in 2 C.F.R. § 200 audit log.');
  };

  const isInOp =
    !isLandingPage && !showFieldGuide && !showLegal && !showSettings && currentStep === 7;
  const shouldShowConsentModal =
    !embedRuntime.isEmbedded && !appSettings.legalAcknowledgedAtUtc && !showLegal;

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F2F2F7] text-[#1C1C1E] flex lg:grid lg:grid-cols-[288px_1fr]">
      {/* 1. Desktop Sidebar — Glove-Ready 56px Navigation Rows */}
      <aside className="hidden lg:flex flex-col bg-[#F2F2F7] text-[#1C1C1E] border-r border-[#D1D1D6] shrink-0 z-20 overflow-y-auto">
        <div className="p-4 border-b border-[#D1D1D6] bg-white/90">
          <AberTechBrand subtitle="Mountain Rescue" />
        </div>

        <div className="p-3.5 space-y-5 flex-1">
          {/* Home Launchpad */}
          <button
            type="button"
            onClick={() => {
              setShowSettings(false);
              setShowFieldGuide(false);
              setShowLegal(false);
              setIsLandingPage(true);
            }}
            className={`w-full min-h-[56px] px-4 rounded-2xl text-base font-semibold flex items-center gap-3 transition-all border cursor-pointer ${
              isLandingPage
                ? 'bg-[#007AFF] text-white border-[#0062CC]'
                : 'bg-white text-[#1C1C1E] border-[#D1D1D6] hover:bg-[#E5E5EA]'
            }`}
          >
            <Home size={20} className={isLandingPage ? 'text-white' : 'text-[#007AFF]'} />
            <span>Home Launchpad</span>
          </button>

          {/* Active Operation Dedicated Screens */}
          <div className="space-y-2">
            <div className="px-2 text-xs font-semibold text-[#636366]">Active Operation</div>
            <div className="space-y-1.5">
              {(
                [
                  { id: 'MAP' as ActiveOpTab, label: 'Tactical Map', icon: <MapIcon size={20} /> },
                  {
                    id: 'TEAMS' as ActiveOpTab,
                    label: 'Teams & Battery',
                    icon: <Users size={20} />,
                    alert: activeOp.criticalBatteryCount > 0,
                  },
                  {
                    id: 'WEATHER' as ActiveOpTab,
                    label: 'Weather & Cache',
                    icon: <CloudRain size={20} />,
                  },
                  {
                    id: 'LOG' as ActiveOpTab,
                    label: 'Field Log & Safety',
                    icon: <ClipboardList size={20} />,
                    alert: activeOp.driftedTeams.length > 0,
                  },
                ] as const
              ).map((item) => {
                const active = isInOp && activeOpTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToStep(7, item.id)}
                    className={`w-full min-h-[56px] px-4 rounded-2xl text-base flex items-center justify-between gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#E8F2FF] text-[#007AFF] font-bold border border-[#007AFF]/25'
                        : 'bg-white text-[#1C1C1E] font-medium border border-[#D1D1D6] hover:bg-[#E5E5EA]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className={active ? 'text-[#007AFF]' : 'text-[#636366]'}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {'alert' in item && item.alert && (
                      <span className="w-3 h-3 rounded-full bg-[#FF3B30] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mission Management Screens */}
          <div className="space-y-2">
            <div className="px-2 text-xs font-semibold text-[#636366]">Mission Flow</div>
            <div className="space-y-1.5">
              {[
                { step: 1, label: 'Missions & Archive', icon: <Layers size={20} /> },
                { step: 5, label: 'Search Plan Area', icon: <Compass size={20} /> },
                { step: 8, label: 'Evidence Review', icon: <Camera size={20} /> },
                { step: 9, label: 'Closeout & Audit', icon: <FileText size={20} /> },
              ].map((item) => {
                const active =
                  !isLandingPage && !showFieldGuide && !showSettings && currentStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => navigateToStep(item.step)}
                    className={`w-full min-h-[56px] px-4 rounded-2xl text-base flex items-center gap-3 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#E8F2FF] text-[#007AFF] font-bold border border-[#007AFF]/25'
                        : 'bg-white text-[#1C1C1E] font-medium border border-[#D1D1D6] hover:bg-[#E5E5EA]'
                    }`}
                  >
                    <span className={active ? 'text-[#007AFF]' : 'text-[#636366]'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setIsLandingPage(false);
                  setShowSettings(false);
                  setShowLegal(false);
                  setShowFieldGuide(true);
                }}
                className={`w-full min-h-[56px] px-4 rounded-2xl text-base flex items-center gap-3 transition-all cursor-pointer ${
                  showFieldGuide
                    ? 'bg-[#E8F2FF] text-[#007AFF] font-bold border border-[#007AFF]/25'
                    : 'bg-white text-[#1C1C1E] font-medium border border-[#D1D1D6] hover:bg-[#E5E5EA]'
                }`}
              >
                <BookOpen
                  size={20}
                  className={showFieldGuide ? 'text-[#007AFF]' : 'text-[#636366]'}
                />
                <span>Field Guide</span>
              </button>

              <button
                type="button"
                onClick={() => openLegalHub('SAFETY')}
                className={`w-full min-h-[56px] px-4 rounded-2xl text-base flex items-center gap-3 transition-all cursor-pointer ${
                  showLegal
                    ? 'bg-[#E8F2FF] text-[#007AFF] font-bold border border-[#007AFF]/25'
                    : 'bg-white text-[#1C1C1E] font-medium border border-[#D1D1D6] hover:bg-[#E5E5EA]'
                }`}
              >
                <Scale size={20} className={showLegal ? 'text-[#007AFF]' : 'text-[#636366]'} />
                <span>Legal &amp; GDPR</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Settings Button */}
        <div className="p-3.5 border-t border-[#D1D1D6] bg-white/90">
          <button
            type="button"
            onClick={() => {
              setIsLandingPage(false);
              setShowFieldGuide(false);
              setShowLegal(false);
              setShowSettings(true);
            }}
            className={`w-full min-h-[56px] px-4 rounded-2xl border text-base font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
              showSettings
                ? 'bg-[#007AFF] text-white border-[#0062CC]'
                : 'bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#1C1C1E] border-[#D1D1D6]'
            }`}
          >
            <SettingsIcon size={20} />
            <span>Settings &amp; Embed</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden min-w-0">
        {/* Portfolio Embed Top Bar (visible when ?embed=1 or in Embed Preview) */}
        {embedRuntime.isEmbedded && embedRuntime.showDemoBar && (
          <PortfolioEmbedBar
            isPreviewOverride={embedRuntime.isPreviewOverride}
            fullScreenUrl={getDefaultHostedUrl()}
            onResetDemo={handleResetDemo}
            onOpenLegal={() => openLegalHub('SAFETY')}
            onExitPreview={embedRuntime.isPreviewOverride ? handleExitEmbedPreview : undefined}
          />
        )}

        {/* Desktop Slim Status Strip (hidden when Portfolio Embed bar is shown) */}
        {!embedRuntime.isEmbedded && (
          <div className="shrink-0">
            <DualStatusHeader />
          </div>
        )}

        {/* Mobile Compact App Bar (<1024px) */}
        <div className="lg:hidden shrink-0 flex items-center justify-between px-3 py-2 bg-white/95 backdrop-blur-md border-b border-[#D1D1D6]">
          <button
            type="button"
            onClick={() => {
              setShowSettings(false);
              setShowFieldGuide(false);
              setShowLegal(false);
              setIsLandingPage(true);
            }}
            className="min-h-[52px] px-2 rounded-xl flex items-center cursor-pointer"
            aria-label="Go to Home Launchpad"
          >
            <AberTechBrand subtitle="" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsLandingPage(false);
                setShowFieldGuide(false);
                setShowLegal(false);
                setShowSettings(!showSettings);
              }}
              className={`min-h-[52px] min-w-[52px] px-3.5 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer border ${
                showSettings
                  ? 'bg-[#007AFF] text-white border-[#0062CC]'
                  : 'bg-[#F2F2F7] text-[#1C1C1E] border-[#D1D1D6]'
              }`}
              aria-label="Settings"
            >
              <SettingsIcon size={20} />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>

        {/* Active Screen Container */}
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden relative hig-scroll-view">
          {isLandingPage ? (
            <LandingPage
              activeRescue={currentRescue}
              completedCount={rescues.filter((r) => r.status === 'COMPLETED').length}
              onResumeActiveOperation={() => navigateToStep(7, 'MAP')}
              onEnterWorkspace={() => navigateToStep(1)}
              onStartNewIncident={handleNewIncident}
              onOpenFieldGuide={() => {
                setIsLandingPage(false);
                setShowLegal(false);
                setShowFieldGuide(true);
              }}
              onOpenLegal={() => openLegalHub('SAFETY')}
            />
          ) : showLegal ? (
            <LegalComplianceScreen
              initialTab={legalInitialTab}
              onBack={() => setShowLegal(false)}
              onAfterEraseAll={() => {
                const fresh = rescueRepository.allRescues;
                if (fresh[0]) {
                  setSelectedRescueId(fresh[0].id);
                  activeOp.resetDemoState(fresh[0]);
                }
              }}
            />
          ) : showFieldGuide ? (
            <FieldGuideScreen
              completedCount={rescues.filter((r) => r.status === 'COMPLETED').length}
              onBack={() => {
                setShowFieldGuide(false);
                setIsLandingPage(true);
              }}
              onNavigateToStep={(step) => navigateToStep(step, step === 7 ? 'MAP' : undefined)}
              onOpenLegal={() => openLegalHub('GDPR')}
            />
          ) : showSettings ? (
            <SettingsScreen
              onBack={() => setShowSettings(false)}
              onOpenLegal={() => openLegalHub('DATA')}
              onPreviewEmbed={handlePreviewEmbed}
            />
          ) : currentStep === 1 ? (
            <MissionsScreen
              rescues={rescues}
              onOpenRescue={handleOpenRescue}
              onNewIncident={handleNewIncident}
              onOpenAudit={handleOpenAudit}
              onOpenEvidence={() => navigateToStep(8)}
            />
          ) : currentStep === 2 ? (
            <NewIncidentScreen
              initialValues={wizardDraft}
              onCancel={() => navigateToStep(1)}
              onNext={handleStep2Next}
            />
          ) : currentStep === 3 ? (
            <LastKnownLocationScreen
              initialPin={wizardDraft.pin}
              initialLabel={wizardDraft.location_label}
              initialUncertainty={wizardDraft.uncertainty_m}
              missionRef={wizardDraft.mission_reference}
              onBack={() => navigateToStep(2)}
              onNext={handleStep3Next}
            />
          ) : currentStep === 4 ? (
            <SubjectLastSeenScreen
              initialMode={wizardDraft.travel_mode}
              initialDate={wizardDraft.date}
              initialTime={wizardDraft.time}
              initialSubject={wizardDraft.subject}
              initialTerrain={wizardDraft.terrain_type}
              initialContext={wizardDraft.subject_context}
              missionRef={wizardDraft.mission_reference}
              onBack={() => navigateToStep(3)}
              onBuildPlan={handleStep4Build}
              isBuilding={isBuildingModel}
            />
          ) : currentStep === 5 && currentRescue ? (
            <SearchPlanScreen
              rescue={currentRescue}
              onRevise={() => navigateToStep(4)}
              onProceedToReview={() => {
                areaPrecacheService.triggerAreaPrecache(currentRescue, {
                  triggeredFrom: 'Search Plan → Commander Confirmation',
                });
                navigateToStep(6);
              }}
              onLaunchActiveOperation={() => {
                areaPrecacheService.triggerAreaPrecache(currentRescue, {
                  triggeredFrom: 'Search Plan → Active Operation Direct Launch',
                  force: true,
                });
                navigateToStep(7, 'MAP');
              }}
            />
          ) : currentStep === 6 && currentRescue ? (
            <ResourcesReviewScreen
              rescue={currentRescue}
              onBack={() => navigateToStep(5)}
              onConfirmAndStart={handleConfirmAndStart}
            />
          ) : currentStep === 7 && currentRescue ? (
            activeOpTab === 'MAP' ? (
              <ActiveMapScreen
                rescue={currentRescue}
                op={activeOp}
                onOpenTeams={() => setActiveOpTab('TEAMS')}
              />
            ) : activeOpTab === 'TEAMS' ? (
              <ActiveTeamsScreen
                rescue={currentRescue}
                op={activeOp}
                onJumpToMap={() => setActiveOpTab('MAP')}
              />
            ) : activeOpTab === 'WEATHER' ? (
              <ActiveWeatherScreen rescue={currentRescue} op={activeOp} />
            ) : (
              <ActiveLogScreen
                rescue={currentRescue}
                op={activeOp}
                onLogObservation={() => setShowLogObservationModal(true)}
                onOpenEvidence={() => navigateToStep(8)}
                onOpenCloseout={() => navigateToStep(9)}
              />
            )
          ) : currentStep === 8 && currentRescue ? (
            <EvidenceReviewScreen
              rescue={currentRescue}
              onBackToOperation={() => navigateToStep(7, 'LOG')}
              onVerifyCandidate={handleVerifyCandidate}
              onRejectCandidate={handleRejectCandidate}
            />
          ) : currentStep === 9 && currentRescue ? (
            <CloseMissionScreen
              rescue={currentRescue}
              onBackToOperation={() => navigateToStep(7, 'LOG')}
              onFinalizeClose={handleFinalizeClose}
              onReopen={handleReopenMission}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center gap-3 p-6 text-base font-medium text-[#636366]">
              <Loader2 size={22} className="animate-spin text-[#007AFF]" />
              <span>Loading mission workspace...</span>
            </div>
          )}
        </main>

        {/* Mobile Glove-Ready Bottom Tab Bar */}
        {!showSettings && !isLandingPage && !showFieldGuide && !showLegal && (
          <MobileBottomNav
            currentStep={currentStep}
            activeOpTab={activeOpTab}
            onNavigateOpTab={(tab) => navigateToStep(7, tab)}
            onNavigateMissions={() => navigateToStep(1)}
            alertCounts={{
              lowBattery: activeOp.criticalBatteryCount,
              drifted: activeOp.driftedTeams.length,
            }}
          />
        )}
      </div>

      {/* First-Visit Safety & UK/EU GDPR Notice (Auto-Hidden in Portfolio Embed Mode) */}
      {shouldShowConsentModal && (
        <ConsentDisclaimerModal
          onAcceptAll={handleAcceptAllConsent}
          onAcceptEssentialOnly={handleAcceptEssentialOnly}
          onOpenLegalHub={() => openLegalHub('GDPR')}
        />
      )}

      {/* Modal Sheet: Log Field Observation (Glove-Ready 56-60px Controls) */}
      {showLogObservationModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowLogObservationModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-5 shadow-2xl border border-[#D1D1D6]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="log-obs-modal-title"
          >
            <div className="flex items-center justify-between border-b border-[#D1D1D6] pb-3">
              <h3 id="log-obs-modal-title" className="font-bold text-lg text-[#1C1C1E]">
                Log Field Observation
              </h3>
              <button
                type="button"
                onClick={() => setShowLogObservationModal(false)}
                className="min-h-[56px] min-w-[56px] inline-flex items-center justify-center rounded-2xl bg-[#F2F2F7] text-[#1C1C1E] cursor-pointer"
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="obs-sector-select"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Sector / Source
                </label>
                <select
                  id="obs-sector-select"
                  value={obsSector}
                  onChange={(e) => setObsSector(e.target.value)}
                  className="w-full px-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                >
                  <option value="Sector A (Alpha)">Sector A · Team Alpha</option>
                  <option value="Sector B (Bravo)">Sector B · Team Bravo</option>
                  <option value="Base Station">Base Station / Storey Arms HQ</option>
                  <option value="Witness Report">Incoming witness report</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="obs-entry-textarea"
                  className="block text-sm font-semibold text-[#1C1C1E] mb-2"
                >
                  Observation Entry
                </label>
                <textarea
                  id="obs-entry-textarea"
                  rows={3}
                  value={obsNote}
                  onChange={(e) => setObsNote(e.target.value)}
                  placeholder="e.g. Footprints heading NE on ridge path; visibility dropping."
                  className="w-full p-4 rounded-2xl border border-[#D1D1D6] text-[#1C1C1E] bg-[#F2F2F7] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#D1D1D6]">
              <SecondaryButton
                onClick={() => setShowLogObservationModal(false)}
                className="w-full"
              >
                Cancel
              </SecondaryButton>
              <PrimaryButton
                onClick={handleSaveObservation}
                disabled={!obsNote.trim()}
                className="w-full"
              >
                Save Entry
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
