import { EmbedStartScreen, EmbedThemeOverride, PortfolioEmbedConfig } from '../types';

export interface ActiveEmbedRuntime {
  isEmbedded: boolean;
  isPreviewOverride: boolean;
  startScreen: EmbedStartScreen;
  themeOverride: EmbedThemeOverride;
  showDemoBar: boolean;
  autoStartGps: boolean;
}

const VALID_START_SCREENS: ReadonlySet<EmbedStartScreen> = new Set([
  'map',
  'launchpad',
  'teams',
  'weather',
  'log',
  'plan',
  'missions',
]);

const VALID_THEMES: ReadonlySet<EmbedThemeOverride> = new Set([
  'default',
  'light',
  'dark',
  'contrast',
]);

export function getDefaultHostedUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://example.github.io/abertech-sar/';
  }
  try {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.search = '';
    cleanUrl.hash = '';
    return cleanUrl.toString();
  } catch {
    return 'https://example.github.io/abertech-sar/';
  }
}

/**
 * Strictly validates that a user-supplied URL uses http: or https: and strips
 * query/hash fragments before appending allowlisted embed parameters.
 */
export function sanitizeHostedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

export function parseEmbedRuntimeFromUrl(searchString?: string): ActiveEmbedRuntime {
  const search =
    searchString !== undefined
      ? searchString
      : typeof window !== 'undefined'
      ? window.location.search
      : '';

  const params = new URLSearchParams(search);
  const embedFlag = params.get('embed');
  const isEmbedded = embedFlag === '1' || embedFlag === 'true';

  const rawStart = (params.get('start') || '').toLowerCase() as EmbedStartScreen;
  const startScreen: EmbedStartScreen = VALID_START_SCREENS.has(rawStart)
    ? rawStart
    : isEmbedded
    ? 'map'
    : 'launchpad';

  const rawTheme = (params.get('theme') || '').toLowerCase() as EmbedThemeOverride;
  const themeOverride: EmbedThemeOverride = VALID_THEMES.has(rawTheme) ? rawTheme : 'default';

  const rawBar = params.get('bar');
  const showDemoBar = rawBar === null ? true : rawBar !== '0' && rawBar !== 'false';

  const rawGps = params.get('gps');
  const autoStartGps = rawGps === null ? true : rawGps !== '0' && rawGps !== 'false';

  return {
    isEmbedded,
    isPreviewOverride: false,
    startScreen,
    themeOverride,
    showDemoBar,
    autoStartGps,
  };
}

export function buildEmbedUrl(config: PortfolioEmbedConfig): string {
  const safeBase = sanitizeHostedUrl(config.hostedUrl) || getDefaultHostedUrl();
  const url = new URL(safeBase);
  url.searchParams.set('embed', '1');
  url.searchParams.set('start', config.startScreen);
  if (config.themeOverride !== 'default') {
    url.searchParams.set('theme', config.themeOverride);
  }
  url.searchParams.set('bar', config.showDemoBar ? '1' : '0');
  url.searchParams.set('gps', config.autoStartGps ? '1' : '0');
  return url.toString();
}

export function buildIframeSnippet(config: PortfolioEmbedConfig): string {
  const embedUrl = buildEmbedUrl(config);
  const height = config.iframeHeight || '760px';

  return [
    '<div style="width:100%;max-width:1280px;margin:0 auto;border-radius:16px;overflow:hidden;border:1px solid #d1d1d6;background:#f2f2f7;">',
    `  <iframe`,
    `    src="${embedUrl}"`,
    `    title="AberTech Mountain Rescue — Interactive Tactical SAR Demo"`,
    `    width="100%"`,
    `    height="${height}"`,
    `    style="border:0;display:block;min-height:600px;"`,
    `    loading="lazy"`,
    `    referrerpolicy="no-referrer"`,
    `    allow="fullscreen"`,
    `    allowfullscreen`,
    `  ></iframe>`,
    '</div>',
  ].join('\n');
}

export function buildGithubPagesMarkdownSnippet(config: PortfolioEmbedConfig): string {
  const embedUrl = buildEmbedUrl(config);
  return [
    '<!-- AberTech Mountain Rescue Interactive Demo (GitHub Pages / Jekyll / Hugo) -->',
    buildIframeSnippet(config),
    '',
    `[Open AberTech Mountain Rescue Full Screen](${embedUrl})`,
  ].join('\n');
}
