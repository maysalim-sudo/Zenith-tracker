import type { ThemeName } from '../ui/theme/themes';

// Every app setting, its defaults, and how saved values are read back.
// Pure (no storage), so tests run it; settings.ts keeps it on the phone.

export type HomeRowId = 'continue' | 'picks' | 'trending' | 'airing' | 'popularTv' | 'popularMovies' | 'anime' | 'myList';
export type GlassStyle = 'glass' | 'frost' | 'solid';
export type ReduceMotion = 'system' | 'on' | 'off';
export type HeroMode = 'continue' | 'pick' | 'hidden';
export type ResumeMode = 'continue' | 'ask';
export type ListSort = 'recent' | 'title' | 'added';

export interface Settings {
  theme: ThemeName;
  glass: GlassStyle;
  posterColour: boolean;
  reduceMotion: ReduceMotion;
  home: { rows: HomeRowId[]; hidden: HomeRowId[]; hero: HeroMode };
  player: { gestures: boolean; autoplayNext: boolean; subtitleLanguage: string | null; resume: ResumeMode };
  listSort: ListSort;
}

export type SettingsPatch = Partial<Omit<Settings, 'home' | 'player'>> & {
  home?: Partial<Settings['home']>;
  player?: Partial<Settings['player']>;
};

export const HOME_ROWS: HomeRowId[] = ['continue', 'picks', 'trending', 'airing', 'popularTv', 'popularMovies', 'anime', 'myList'];
const THEMES: ThemeName[] = ['zenith', 'velvet', 'noir'];

export const DEFAULT_SETTINGS: Settings = {
  theme: 'zenith',
  glass: 'glass',
  posterColour: true,
  reduceMotion: 'system',
  home: { rows: [...HOME_ROWS], hidden: ['myList'], hero: 'pick' },
  player: { gestures: true, autoplayNext: true, subtitleLanguage: null, resume: 'continue' },
  listSort: 'recent',
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = <T,>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

function rowList(v: unknown, fill: boolean): HomeRowId[] {
  const known = Array.isArray(v) ? v.filter((id): id is HomeRowId => HOME_ROWS.includes(id as HomeRowId)) : [];
  const unique = [...new Set(known)];
  return fill ? [...unique, ...HOME_ROWS.filter((id) => !unique.includes(id))] : unique;
}

/** Saved settings (JSON text or an object, maybe from an older version) → complete settings. */
export function mergeSettings(saved: unknown): Settings {
  let raw: unknown = saved;
  if (typeof saved === 'string') {
    try {
      raw = JSON.parse(saved);
    } catch {
      raw = null;
    }
  }
  if (!isObj(raw)) return structuredClone(DEFAULT_SETTINGS);
  const d = DEFAULT_SETTINGS;
  const home = isObj(raw.home) ? raw.home : {};
  const player = isObj(raw.player) ? raw.player : {};
  const lang = player.subtitleLanguage;
  return {
    theme: oneOf(raw.theme, THEMES, d.theme),
    glass: oneOf(raw.glass, ['glass', 'frost', 'solid'] as const, d.glass),
    posterColour: bool(raw.posterColour, d.posterColour),
    reduceMotion: oneOf(raw.reduceMotion, ['system', 'on', 'off'] as const, d.reduceMotion),
    home: {
      rows: home.rows === undefined ? [...d.home.rows] : rowList(home.rows, true),
      hidden: home.hidden === undefined ? [...d.home.hidden] : rowList(home.hidden, false),
      hero: oneOf(home.hero, ['continue', 'pick', 'hidden'] as const, d.home.hero),
    },
    player: {
      gestures: bool(player.gestures, d.player.gestures),
      autoplayNext: bool(player.autoplayNext, d.player.autoplayNext),
      subtitleLanguage: typeof lang === 'string' && lang.length <= 16 ? lang : null,
      resume: oneOf(player.resume, ['continue', 'ask'] as const, d.player.resume),
    },
    listSort: oneOf(raw.listSort, ['recent', 'title', 'added'] as const, d.listSort),
  };
}

export function patchSettings(current: Settings, patch: SettingsPatch): Settings {
  return {
    ...current,
    ...patch,
    home: { ...current.home, ...patch.home },
    player: { ...current.player, ...patch.player },
  };
}
