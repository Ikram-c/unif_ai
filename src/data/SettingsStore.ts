import { AppSettings } from '../types';
import { getDefaultHostedUrl } from '../core/EmbedConfig';

export const SETTINGS_STORAGE_KEY = 'srportal_settings_v3';
export const CURRENT_CONSENT_VERSION = '2026.1';

export const defaultSettings: AppSettings = {
  baseUrl: 'http://localhost:8000/',
  forceDemo: true, // Default to demo mode for standalone browser preview
  timeZone: 'UTC',
  retentionYears: 3, // 3-year 2 CFR 200.334 audit retention
  activeMapPack: 'Bannau map pack',
  deviceTag: 'ABER-04',
  darkMode: false,
  uiScale: 'standard', // Clean default scale with optional foul-weather scaling
  lightingCondition: 'daylight-field', // Balanced high-contrast field theme by default
  gloveMode: true, // 56-64px tactile touch targets
  legalAcknowledgedAtUtc: null,
  consentVersion: CURRENT_CONSENT_VERSION,
  allowExternalWeather: true,
  allowExternalTilePrecache: true,
  portfolioEmbed: {
    hostedUrl: getDefaultHostedUrl(),
    startScreen: 'map',
    themeOverride: 'default',
    showDemoBar: true,
    autoStartGps: true,
    iframeHeight: '760px',
  },
};

export function applyFieldErgonomicsToDOM(settings: AppSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.uiScale = settings.uiScale || 'standard';
  root.dataset.lighting = settings.lightingCondition || 'daylight-field';
  root.dataset.gloveMode = String(settings.gloveMode !== false);
  root.dataset.darkMode = String(Boolean(settings.darkMode));
}

export class SettingsStore {
  private currentSettings: AppSettings;
  private listeners: Array<(s: AppSettings) => void> = [];

  constructor() {
    this.currentSettings = this.load();
    applyFieldErgonomicsToDOM(this.currentSettings);
  }

  get settings(): AppSettings {
    return this.currentSettings;
  }

  load(): AppSettings {
    try {
      const data = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...defaultSettings,
          ...parsed,
          uiScale: parsed.uiScale || defaultSettings.uiScale,
          lightingCondition: parsed.lightingCondition || defaultSettings.lightingCondition,
          gloveMode:
            parsed.gloveMode !== undefined ? parsed.gloveMode : defaultSettings.gloveMode,
          legalAcknowledgedAtUtc: parsed.legalAcknowledgedAtUtc ?? null,
          consentVersion: parsed.consentVersion || CURRENT_CONSENT_VERSION,
          allowExternalWeather:
            parsed.allowExternalWeather !== undefined
              ? Boolean(parsed.allowExternalWeather)
              : defaultSettings.allowExternalWeather,
          allowExternalTilePrecache:
            parsed.allowExternalTilePrecache !== undefined
              ? Boolean(parsed.allowExternalTilePrecache)
              : defaultSettings.allowExternalTilePrecache,
          portfolioEmbed: {
            ...defaultSettings.portfolioEmbed,
            ...(parsed.portfolioEmbed || {}),
            hostedUrl: parsed.portfolioEmbed?.hostedUrl || getDefaultHostedUrl(),
          },
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      ...defaultSettings,
      portfolioEmbed: {
        ...defaultSettings.portfolioEmbed,
        hostedUrl: getDefaultHostedUrl(),
      },
    };
  }

  update(fn: (s: AppSettings) => AppSettings): AppSettings {
    this.currentSettings = fn(this.currentSettings);
    applyFieldErgonomicsToDOM(this.currentSettings);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.currentSettings));
    } catch {
      // ignore storage errors
    }
    this.listeners.forEach((l) => l(this.currentSettings));
    return this.currentSettings;
  }

  resetAllForErasure(): AppSettings {
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {
      // ignore
    }
    this.currentSettings = {
      ...defaultSettings,
      portfolioEmbed: {
        ...defaultSettings.portfolioEmbed,
        hostedUrl: getDefaultHostedUrl(),
      },
    };
    applyFieldErgonomicsToDOM(this.currentSettings);
    this.listeners.forEach((l) => l(this.currentSettings));
    return this.currentSettings;
  }

  subscribe(listener: (s: AppSettings) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const settingsStore = new SettingsStore();
