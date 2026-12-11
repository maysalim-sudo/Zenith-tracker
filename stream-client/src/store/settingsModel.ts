import type { ThemeName } from '../ui/theme/themes';
import { readFilter, sameFilter, type BrowseFilter } from '../lib/browse.ts';
import { QUALITY_PREFS, type QualityPref } from '../player/quality.ts';

// Every app setting, its defaults, and how saved values are read back.
// Pure (no storage), so tests run it; settings.ts keeps it on the phone.

export type HomeRowId = 'continue' | 'picks' | 'trending' | 'airing' | 'popularTv' | 'popularMovies' | 'anime' | 'myList';
/** A Browse filter pinned to Home: its row is `pin:<id>`. */
export interface PinnedRow {
  id: string;
  filter: BrowseFilter;
}
export type HomeRowKey = HomeRowId | `pin:${string}`;
export const MAX_PINNED = 12;
export const pinKey = (id: string): HomeRowKey => `pin:${id}`;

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
  home: { rows: HomeRowKey[]; hidden: HomeRowKey[]; hero: HeroMode; pinned: PinnedRow[] };
  player: { gestures: boolean; autoplayNext: boolean; subtitleLanguage: string | null; resume: ResumeMode; quality: QualityPref };
  listSort: ListSort;
  /** Titles TMDB marks adult (like hentai) in Search, Browse and pinned rows. Off by default, kept on this phone only. */
  adultTitles: boolean;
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
  home: { rows: [...HOME_ROWS], hidden: ['myList'], hero: 'pick', pinned: [] },
  player: { gestures: true, autoplayNext: true, subtitleLanguage: null, resume: 'continue', quality: 'auto' },
  listSort: 'recent',
  adultTitles: false,
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = <T,>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

function rowList(v: unknown, fill: boolean, pins: string[]): HomeRowKey[] {
  const ok = (id: unknown): id is HomeRowKey => HOME_ROWS.includes(id as HomeRowId) || (typeof id === 'string' && pins.includes(id));
  const known = Array.isArray(v) ? v.filter(ok) : [];
  const unique = [...new Set(known)];
  if (!fill) return unique;
  // Built-in rows a saved list lacks go at the end; pinned rows it lacks too.
  return [...unique, ...HOME_ROWS.filter((id) => !unique.includes(id)), ...(pins as HomeRowKey[]).filter((id) => !unique.includes(id))];
}

function pinnedList(v: unknown): PinnedRow[] {
  if (!Array.isArray(v)) return [];
  const out: PinnedRow[] = [];
  for (const p of v) {
    if (out.length >= MAX_PINNED || typeof p !== 'object' || p === null) continue;
    const { id, filter } = p as Record<string, unknown>;
    const f = readFilter(filter);
    if (typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id) && f && !out.some((o) => o.id === id)) out.push({ id, filter: f });
  }
  return out;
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
  const pinned = pinnedList(home.pinned);
  const pins = pinned.map((p) => pinKey(p.id));
  return {
    theme: oneOf(raw.theme, THEMES, d.theme),
    glass: oneOf(raw.glass, ['glass', 'frost', 'solid'] as const, d.glass),
    posterColour: bool(raw.posterColour, d.posterColour),
    reduceMotion: oneOf(raw.reduceMotion, ['system', 'on', 'off'] as const, d.reduceMotion),
    home: {
      rows: home.rows === undefined ? [...d.home.rows, ...pins] : rowList(home.rows, true, pins),
      hidden: home.hidden === undefined ? [...d.home.hidden] : rowList(home.hidden, false, pins),
      hero: oneOf(home.hero, ['continue', 'pick', 'hidden'] as const, d.home.hero),
      pinned,
    },
    player: {
      gestures: bool(player.gestures, d.player.gestures),
      autoplayNext: bool(player.autoplayNext, d.player.autoplayNext),
      subtitleLanguage: typeof lang === 'string' && lang.length <= 16 ? lang : null,
      resume: oneOf(player.resume, ['continue', 'ask'] as const, d.player.resume),
      quality: oneOf(player.quality, QUALITY_PREFS, d.player.quality),
    },
    listSort: oneOf(raw.listSort, ['recent', 'title', 'added'] as const, d.listSort),
    adultTitles: bool(raw.adultTitles, d.adultTitles),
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

/** Pin a Browse filter to Home: a new row at the top of the list, shown. Null when it's already pinned or the list is full. */
export function pinFilter(current: Settings, filter: BrowseFilter, id: string): SettingsPatch | null {
  const { home } = current;
  if (home.pinned.length >= MAX_PINNED || home.pinned.some((p) => sameFilter(p.filter, filter))) return null;
  const key = pinKey(id);
  return { home: { pinned: [...home.pinned, { id, filter }], rows: [key, ...home.rows] } };
}

/** Take a pinned row off Home completely. */
export function unpinRow(current: Settings, id: string): SettingsPatch {
  const key = pinKey(id);
  const { home } = current;
  return {
    home: {
      pinned: home.pinned.filter((p) => p.id !== id),
      rows: home.rows.filter((r) => r !== key),
      hidden: home.hidden.filter((r) => r !== key),
    },
  };
}

