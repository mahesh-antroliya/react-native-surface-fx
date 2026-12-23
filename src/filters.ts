import type { ViewStyle } from 'react-native';

/** One entry of the `filter` style (React Native 0.76+, New Architecture). */
export type Filter = Exclude<NonNullable<ViewStyle['filter']>, string>[number];

export type FilterName =
  | 'brightness'
  | 'opacity'
  | 'blur'
  | 'contrast'
  | 'dropShadow'
  | 'grayscale'
  | 'hueRotate'
  | 'invert'
  | 'saturate'
  | 'sepia';

/**
 * A filter with what to use where part of it is unsupported.
 * If every function in `filter` works on the current platform it is used as is;
 * otherwise `fallback` is used, or, without one, only the supported functions.
 */
export type FilterSpec = {
  filter: Filter[];
  fallback?: Filter[];
};

export type PlatformInfo = { OS: string; Version?: number | string };

// From reactnative.dev/docs/view-style-props#filter (0.89):
// iOS supports only brightness and opacity; blur and dropShadow need Android 12 (API 31).
const IOS_FILTERS = new Set<string>(['brightness', 'opacity']);
const ANDROID_12_FILTERS = new Set<string>(['blur', 'dropShadow']);

export function filterName(f: Filter): FilterName {
  return Object.keys(f)[0] as FilterName;
}

/** Whether a filter function renders on this platform. */
export function isFilterSupported(name: FilterName, platform: PlatformInfo): boolean {
  if (platform.OS === 'web') return true;
  if (platform.OS === 'android') {
    if (ANDROID_12_FILTERS.has(name)) return Number(platform.Version) >= 31;
    return true;
  }
  // ios, and anything else we don't know about
  return IOS_FILTERS.has(name);
}

/** Pick the filter list to apply on this platform. */
export function resolveFilter(spec: FilterSpec | Filter[] | null | undefined, platform: PlatformInfo): Filter[] {
  if (!spec) return [];
  const { filter, fallback } = Array.isArray(spec) ? { filter: spec, fallback: undefined } : spec;
  const supported = filter.filter((f) => isFilterSupported(filterName(f), platform));
  if (supported.length === filter.length) return filter;
  if (fallback) return fallback.filter((f) => isFilterSupported(filterName(f), platform));
  return supported;
}

/** Ready-made filters with sensible iOS fallbacks. */
export const presets = {
  /** Greyed-out, for disabled controls. iOS: faded. */
  disabled: { filter: [{ grayscale: 1 }, { opacity: 0.5 }], fallback: [{ opacity: 0.45 }] },
  /** Darker, e.g. behind a modal or for an inactive item. */
  dimmed: { filter: [{ brightness: 0.7 }] },
  /** Slightly brighter, for hover/focus. */
  highlight: { filter: [{ brightness: 1.12 }] },
  /** Slightly darker, for a pressed state. */
  pressed: { filter: [{ brightness: 0.9 }] },
  /** Black and white with a bit more contrast. iOS: unchanged. */
  noir: { filter: [{ grayscale: 1 }, { contrast: 1.15 }], fallback: [] },
  /** Warm, faded photo look. iOS: unchanged. */
  vintage: { filter: [{ sepia: 0.55 }, { contrast: 1.08 }, { saturate: 1.2 }], fallback: [] },
  /** Blurred content (Android 12+). Elsewhere: faded so it still reads as "in the background". */
  frosted: { filter: [{ blur: 8 }], fallback: [{ opacity: 0.35 }] },
} satisfies Record<string, FilterSpec>;

export type FilterPreset = keyof typeof presets;
