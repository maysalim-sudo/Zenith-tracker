import type { ThemeName } from '../ui/theme/themes';

// Zenith Tracker's look and library settings, their defaults, and how saved
// values are read back. Up Next's own choices stay in store/prefs.ts.
// Pure (no storage), so tests run it; settings.ts keeps it on the device.

export type GlassStyle = 'glass' | 'frost' | 'solid';
export type ReduceMotion = 'system' | 'on' | 'off';
export type LibrarySort = 'recent' | 'title' | 'added';

export interface Settings {
  theme: ThemeName;
  glass: GlassStyle;
  posterColour: boolean;
  reduceMotion: ReduceMotion;
  librarySort: LibrarySort;
}

const THEMES: ThemeName[] = ['zenith', 'ink', 'moss', 'sakura', 'lamplight', 'slate'];

export const DEFAULT_SETTINGS: Settings = {
  theme: 'zenith',
  glass: 'glass',
  posterColour: true,
  reduceMotion: 'system',
  librarySort: 'recent',
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = <T,>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);

export function mergeSettings(saved: unknown): Settings {
  let raw: unknown = saved;
  if (typeof saved === 'string') {
    try {
      raw = JSON.parse(saved);
    } catch {
      raw = null;
    }
  }
  if (!isObj(raw)) return { ...DEFAULT_SETTINGS };
  const d = DEFAULT_SETTINGS;
  return {
    theme: oneOf(raw.theme, THEMES, d.theme),
    glass: oneOf(raw.glass, ['glass', 'frost', 'solid'] as const, d.glass),
    posterColour: typeof raw.posterColour === 'boolean' ? raw.posterColour : d.posterColour,
    reduceMotion: oneOf(raw.reduceMotion, ['system', 'on', 'off'] as const, d.reduceMotion),
    librarySort: oneOf(raw.librarySort, ['recent', 'title', 'added'] as const, d.librarySort),
  };
}

export function patchSettings(current: Settings, patch: Partial<Settings>): Settings {
  return { ...current, ...patch };
}
