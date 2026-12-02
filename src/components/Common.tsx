import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Info,
  CheckCircle2,
  Radio,
  Compass,
  FileText,
  Layers,
  AlertTriangle,
  CloudDownload,
  RefreshCw,
  Users,
  CloudRain,
  ArrowLeft,
} from 'lucide-react';
import { Rescue, ServerStatus } from '../types';
import { rescueRepository } from '../data/RescueRepository';
import { areaPrecacheService, PrecacheSnapshot } from '../core/AreaPrecacheService';

export type ActiveOpTab = 'MAP' | 'TEAMS' | 'WEATHER' | 'LOG';

/**
 * Apple HIG App Icon Squircle Brand Header (Pure Vector Icon, Zero Pill Clutter)
 */
export const AberTechBrand: React.FC<{
  subtitle?: string;
  className?: string;
  dark?: boolean;
}> = ({ subtitle = 'Mountain Rescue', className = '', dark = false }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className="w-11 h-11 hig-app-icon bg-[#007AFF] text-white flex items-center justify-center shrink-0 shadow-xs"
        aria-hidden="true"
      >
        <Compass size={24} strokeWidth={2.25} />
      </div>
      <div className="flex flex-col leading-tight select-none min-w-0">
        <span
          className={`font-sans font-bold text-lg tracking-tight whitespace-nowrap ${
            dark ? 'text-white' : 'text-[#1C1C1E]'
          }`}
        >
          AberTech
        </span>
        {subtitle && (
          <span
            className={`text-xs font-medium truncate ${
              dark ? 'text-[#AEAEB2]' : 'text-[#636366]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * Clean Apple HIG Grouped Card Surface
 */
export const MountainHorizonCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  mountainVariant?: 'clean' | 'valley' | 'woodcut';
}> = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl bg-white text-[#1C1C1E] border border-[#D1D1D6] shadow-xs ${
        onClick ? 'cursor-pointer hover:border-[#007AFF] active:scale-[0.99] transition-all' : ''
      } ${className}`}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/**
 * Apple HIG Activity Ring (Cumulative progress ring)
 */
export const ActivityRing: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  dark?: boolean;
}> = ({
  percentage,
  size = 42,
  strokeWidth = 4.5,
  color = '#007AFF',
  label,
  dark = false,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const offset = 100 - clamped;
  const center = size / 2;
  const radius = center - strokeWidth;

  return (
    <div
      className="inline-flex items-center gap-2.5"
      title={label ? `${label}: ${clamped}%` : `${clamped}%`}
    >
      <div
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
        <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={dark ? '#38383A' : '#E5E5EA'}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={offset}
            className="transition-all duration-300"
          />
        </svg>
        <span
          className={`absolute text-[11px] font-mono font-bold tabular-nums ${
            dark ? 'text-white' : 'text-[#1C1C1E]'
          }`}
        >
          {clamped}%
        </span>
      </div>
      {label && (
        <span
          className={`text-sm font-medium ${
            dark ? 'text-[#AEAEB2]' : 'text-[#3A3A3C]'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
};

/**
 * Slim, Calm Top Connection & Offline Cache Strip (Respects Mobile Sticky Cap)
 */
export const DualStatusHeader: React.FC<{
  lastSavedUtc?: string;
  lastRadioCheckUtc?: string;
  onRefresh?: () => void;
}> = ({
  lastSavedUtc = '12:30 UTC',
  lastRadioCheckUtc = '12:24 UTC',
  onRefresh,
}) => {
  const [status, setStatus] = useState<ServerStatus>(rescueRepository.currentStatus);
  const [precache, setPrecache] = useState<PrecacheSnapshot>(
    areaPrecacheService.currentSnapshot
  );

  useEffect(() => {
    const unsubStatus = rescueRepository.subscribeStatus(setStatus);
    const unsubPrecache = areaPrecacheService.subscribe(setPrecache);
    return () => {
      unsubStatus();
      unsubPrecache();
    };
  }, []);

  return (
    <div className="hidden lg:flex items-center justify-between gap-4 px-6 py-2.5 bg-white/95 backdrop-blur-md border-b border-[#D1D1D6] text-sm">
      <div className="flex items-center gap-4 text-[#3A3A3C] min-w-0">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <CheckCircle2 size={15} className="text-[#34C759] shrink-0" />
          <span>Saved locally</span>
          <span aria-hidden="true" className="text-[#8E8E93]">·</span>
          <span className="font-mono font-semibold tabular-nums text-[#1C1C1E]">
            {lastSavedUtc}
          </span>
        </span>

        <span aria-hidden="true" className="text-[#D1D1D6]">|</span>

        <button
          type="button"
          onClick={onRefresh || (() => rescueRepository.checkHealth())}
          className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium hover:text-[#007AFF] transition-colors cursor-pointer"
          title="Tap to check radio gateway link"
        >
          <Radio
            size={15}
            className={status.state === 'ONLINE' ? 'text-[#34C759]' : 'text-[#FF9500]'}
          />
          <span className={status.state === 'ONLINE' ? 'text-[#15803D]' : 'text-[#9A690B]'}>
            {status.state === 'ONLINE'
              ? 'Radio link online'
              : `Offline · last check ${lastRadioCheckUtc}`}
          </span>
        </button>

        {precache.state !== 'IDLE' && (
          <>
            <span aria-hidden="true" className="text-[#D1D1D6]">|</span>
            <span
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-semibold tabular-nums text-[#1C1C1E]"
              title={precache.currentTaskLabel}
            >
              <CloudDownload
                size={15}
                className={
                  precache.state === 'PRECACHING'
                    ? 'text-[#007AFF] animate-pulse'
                    : 'text-[#34C759]'
                }
              />
              <span>
                {precache.state === 'PRECACHING'
                  ? `Caching ${precache.progressPct}% (${precache.tilesLoaded}/${precache.tilesTotal})`
                  : `Offline map ready · ${precache.tilesLoaded} tiles`}
              </span>
            </span>
          </>
        )}
      </div>
    </div>
  );
};

/**
 * Apple HIG Background Map Tile & Weather Pre-Cache Status Card (Glove-Ready 56px Refresh)
 */
export const AreaPrecacheBanner: React.FC<{
  rescue: Rescue;
  compact?: boolean;
  className?: string;
}> = ({ rescue, compact = false, className = '' }) => {
  const [snapshot, setSnapshot] = useState<PrecacheSnapshot>(
    areaPrecacheService.currentSnapshot
  );

  useEffect(() => {
    return areaPrecacheService.subscribe(setSnapshot);
  }, []);

  const handleForceResync = () => {
    areaPrecacheService.triggerAreaPrecache(rescue, {
      triggeredFrom: 'Manual Commander Re-Sync',
      force: true,
    });
  };

  const isCaching = snapshot.state === 'PRECACHING';
  const isReady = snapshot.state === 'READY';

  return (
    <div
      className={`rounded-2xl border p-5 transition-all bg-white text-[#1C1C1E] space-y-4 ${
        isCaching ? 'border-[#007AFF]' : 'border-[#D1D1D6]'
      } ${className}`}
      role="region"
      aria-label="Offline Area Cache Status"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-12 h-12 hig-app-icon flex items-center justify-center shrink-0 ${
              isCaching
                ? 'bg-[#E8F2FF] text-[#007AFF]'
                : 'bg-[#E8F8EE] text-[#15803D]'
            }`}
          >
            <CloudDownload size={22} className={isCaching ? 'animate-pulse' : ''} />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="font-bold text-base text-[#1C1C1E]">
              {isCaching
                ? `Downloading Offline Area (${snapshot.progressPct}%)`
                : isReady
                ? 'Offline Map & Weather Ready'
                : 'Offline Area Cache Standby'}
            </div>
            <div className="text-sm text-[#636366] font-mono tabular-nums">
              {snapshot.tilesLoaded}/{snapshot.tilesTotal || 48} map tiles ·{' '}
              {snapshot.weatherSectorsLoaded}/{snapshot.weatherSectorsTotal || 18} weather sectors ·{' '}
              {snapshot.cachedAreaKm2} km²
            </div>
            {!compact && (
              <p className="text-xs text-[#636366] truncate">{snapshot.currentTaskLabel}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleForceResync}
          disabled={isCaching}
          className="min-h-[56px] px-5 py-3 rounded-2xl text-base font-semibold inline-flex items-center justify-center gap-2 bg-[#E8F2FF] hover:bg-[#D6E8FF] text-[#007AFF] border border-[#007AFF]/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
        >
          <RefreshCw size={18} className={isCaching ? 'animate-spin' : ''} />
          <span>{isCaching ? 'Syncing...' : 'Refresh Cache'}</span>
        </button>
      </div>

      {isCaching && (
        <div className="w-full h-2.5 bg-[#E5E5EA] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#007AFF] transition-all duration-300 rounded-full"
            style={{ width: `${snapshot.progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
};

/**
 * Calm Screen Subheader Bar with Optional Glove-Sized Back Button
 */
export const StepHeader: React.FC<{
  stepNumber: string;
  stepTitle: string;
  missionRef?: string;
  onBack?: () => void;
  backLabel?: string;
}> = ({ stepNumber, stepTitle, missionRef, onBack, backLabel = 'Back' }) => {
  return (
    <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-white/95 backdrop-blur-md text-[#1C1C1E] border-b border-[#D1D1D6]">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[56px] px-4 rounded-2xl bg-[#F2F2F7] hover:bg-[#E5E5EA] text-[#007AFF] font-semibold text-base inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft size={20} />
            <span>{backLabel}</span>
          </button>
        )}
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-mono font-bold text-[#007AFF] tabular-nums shrink-0">
            {stepNumber}
          </span>
          <span aria-hidden="true" className="text-[#8E8E93]">·</span>
          <span className="text-[#3A3A3C] font-semibold truncate">{stepTitle}</span>
        </div>
      </div>

      {missionRef && (
        <span className="text-sm font-mono font-bold text-[#1C1C1E] tabular-nums shrink-0 whitespace-nowrap">
          {missionRef}
        </span>
      )}
    </div>
  );
};

/**
 * Calm Apple HIG Callout Banners
 */
export const PlanningEstimateNotice: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    className={`bg-[#FFF8E6] border border-[#FF9500]/40 text-[#78350F] rounded-2xl p-5 flex items-start gap-3.5 ${className}`}
  >
    <AlertTriangle size={22} className="shrink-0 mt-0.5 text-[#D97706]" />
    <div className="text-sm leading-relaxed">
      <span className="font-bold block mb-1 text-[#1C1C1E]">Planning Estimate</span>
      Probability contours model reach under recorded assumptions. They guide team tasking and do not confirm subject location.
    </div>
  </div>
);

export const PrivateByDefaultNotice: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    className={`bg-white border border-[#D1D1D6] text-[#1C1C1E] rounded-2xl p-5 flex items-start gap-3.5 ${className}`}
  >
    <Info size={22} className="shrink-0 mt-0.5 text-[#007AFF]" />
    <div className="text-sm leading-relaxed text-[#3A3A3C]">
      <span className="font-bold text-[#1C1C1E] block mb-1">Stored Locally</span>
      Incident records stay on this device until you explicitly export or sync them.
    </div>
  </div>
);

export const ComplianceNotice: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`bg-[#E8F2FF] border border-[#007AFF]/25 text-[#1C1C1E] rounded-2xl p-5 flex items-start gap-3.5 ${className}`}
  >
    <ShieldAlert size={22} className="shrink-0 mt-0.5 text-[#007AFF]" />
    <div className="text-sm leading-relaxed text-[#3A3A3C]">
      <span className="font-bold block mb-1 text-[#1C1C1E]">
        2 C.F.R. § 200.334 Audit Retention
      </span>
      Records are retained locally for 3 years with a timestamped seal upon mission closeout.
    </div>
  </div>
);

/**
 * Standard Apple HIG Grouped Card Component
 */
export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`tactical-card rounded-2xl p-5 sm:p-6 ${
      onClick ? 'cursor-pointer hover:border-[#007AFF] active:scale-[0.99] transition-all' : ''
    } ${className}`}
  >
    {children}
  </div>
);

/**
 * Semantic Status Indicator (High-contrast text + icon, never hue-only)
 */
export const StatusBadge: React.FC<{
  type: 'green' | 'amber' | 'red' | 'neutral';
  label: string;
  icon?: React.ReactNode;
  className?: string;
}> = ({ type, label, icon, className = '' }) => {
  const styles = {
    green: 'text-[#15803D]',
    amber: 'text-[#9A690B]',
    red: 'text-[#B91C1C]',
    neutral: 'text-[#3A3A3C]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap ${styles[type]} ${className}`}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
};

/**
 * Glove-Ready Primary Button (60px standard, 64px large)
 */
export const PrimaryButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  size?: 'md' | 'lg';
}> = ({
  children,
  onClick,
  disabled = false,
  className = '',
  icon,
  type = 'button',
  size = 'md',
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center gap-2.5 px-6 rounded-2xl font-semibold text-white bg-[#007AFF] hover:bg-[#0062CC] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed shadow-xs transition-all cursor-pointer whitespace-nowrap ${
      size === 'lg' ? 'min-h-[64px] py-4 text-lg' : 'min-h-[60px] py-3.5 text-base'
    } ${className}`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

/**
 * Glove-Ready Secondary Button (56px standard, 64px large)
 */
export const SecondaryButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  size?: 'md' | 'lg';
}> = ({
  children,
  onClick,
  disabled = false,
  className = '',
  icon,
  type = 'button',
  size = 'md',
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center gap-2.5 px-5 rounded-2xl font-semibold text-[#007AFF] bg-[#E8F2FF] hover:bg-[#D6E8FF] border border-[#007AFF]/20 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap ${
      size === 'lg' ? 'min-h-[64px] py-4 text-lg' : 'min-h-[56px] py-3 text-base'
    } ${className}`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

/**
 * Glove-Ready Destructive / Alert Button (56px-60px)
 */
export const DangerButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}> = ({ children, onClick, disabled = false, className = '', icon }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[60px] rounded-2xl font-semibold text-base text-[#B91C1C] bg-[#FEE2E2] hover:bg-[#FECACA] border border-[#FF3B30]/30 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap ${className}`}
  >
    {icon}
    <span>{children}</span>
  </button>
);

/**
 * Glove-Ready Bottom Tab Bar (Dedicated Map | Teams | Weather | Log | Missions)
 */
export const MobileBottomNav: React.FC<{
  currentStep: number;
  activeOpTab: ActiveOpTab;
  onNavigateOpTab: (tab: ActiveOpTab) => void;
  onNavigateMissions: () => void;
  alertCounts?: {
    lowBattery: number;
    drifted: number;
  };
}> = ({
  currentStep,
  activeOpTab,
  onNavigateOpTab,
  onNavigateMissions,
  alertCounts = { lowBattery: 0, drifted: 0 },
}) => {
  const isOp = currentStep === 7;
  const items = [
    {
      id: 'MAP',
      label: 'Map',
      active: isOp && activeOpTab === 'MAP',
      icon: <Compass size={22} />,
      onClick: () => onNavigateOpTab('MAP'),
      hasAlert: false,
    },
    {
      id: 'TEAMS',
      label: 'Teams',
      active: isOp && activeOpTab === 'TEAMS',
      icon: <Users size={22} />,
      onClick: () => onNavigateOpTab('TEAMS'),
      hasAlert: alertCounts.lowBattery > 0,
    },
    {
      id: 'WEATHER',
      label: 'Weather',
      active: isOp && activeOpTab === 'WEATHER',
      icon: <CloudRain size={22} />,
      onClick: () => onNavigateOpTab('WEATHER'),
      hasAlert: false,
    },
    {
      id: 'LOG',
      label: 'Log',
      active: isOp && activeOpTab === 'LOG',
      icon: <FileText size={22} />,
      onClick: () => onNavigateOpTab('LOG'),
      hasAlert: alertCounts.drifted > 0,
    },
    {
      id: 'MISSIONS',
      label: 'Missions',
      active: !isOp,
      icon: <Layers size={22} />,
      onClick: onNavigateMissions,
      hasAlert: false,
    },
  ];

  return (
    <nav
      aria-label="Primary Field Navigation"
      className="lg:hidden shrink-0 bg-white/95 backdrop-blur-md border-t border-[#D1D1D6] px-1.5 pt-1.5 hig-tab-bar grid grid-cols-5 gap-1 z-30"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={item.onClick}
          className={`relative flex flex-col items-center justify-center gap-1 min-h-[58px] rounded-xl text-xs transition-colors active:scale-[0.97] cursor-pointer ${
            item.active
              ? 'bg-[#E8F2FF] text-[#007AFF] font-bold'
              : 'text-[#636366] font-semibold hover:bg-[#F2F2F7]'
          }`}
        >
          {item.icon}
          <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
          {item.hasAlert && (
            <span
              className="absolute top-1.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#FF3B30]"
              aria-label="Alert active"
            />
          )}
        </button>
      ))}
    </nav>
  );
};
