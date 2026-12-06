import { useMemo } from 'react';
import type { TextStyle } from 'react-native';
import { useSettings, type GlassStyle } from '@/store/settings';
import { useReducedMotion } from './reducedMotion';
import { THEMES, type Palette, type ThemeName } from './themes';

/** Tracker's extra roles, worked out from each theme. */
export interface TrackerPalette extends Palette {
  accentSoft: string;
  accentDeep: string;
  warnSoft: string;
  destructiveSoft: string;
}

function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function mix(a: string, b: string, t: number) {
  const A = parseInt(a.slice(1, 7), 16);
  const B = parseInt(b.slice(1, 7), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

const PALETTES = Object.fromEntries(
  Object.entries(THEMES).map(([name, p]) => [
    name,
    { ...p, accentSoft: alpha(p.accent, 0.14), accentDeep: mix(p.surface2, p.accent, 0.18), warnSoft: alpha(p.warn, 0.14), destructiveSoft: alpha(p.destructive, 0.14) },
  ])
) as Record<ThemeName, TrackerPalette>;
import { motion, radius, size, space, type, type TypeToken } from './tokens';

/** Inter's family names as loaded in the root layout, one per weight. */
export const INTER = {
  '400': 'Inter_400Regular',
  '500': 'Inter_500Medium',
  '600': 'Inter_600SemiBold',
  '700': 'Inter_700Bold',
} as const;

export function font(weight: keyof typeof INTER): string {
  return INTER[weight];
}

/** A type token as a ready text style (Android needs one family per weight). */
export function textStyle(token: TypeToken): TextStyle {
  const t = type[token];
  return { fontFamily: INTER[t.fontWeight], fontSize: t.fontSize, lineHeight: t.lineHeight, letterSpacing: t.letterSpacing };
}

export const text = Object.fromEntries(Object.keys(type).map((k) => [k, textStyle(k as TypeToken)])) as Record<TypeToken, TextStyle>;

export interface Theme {
  name: ThemeName;
  c: TrackerPalette;
  space: typeof space;
  radius: typeof radius;
  size: typeof size;
  text: typeof text;
  motion: typeof motion;
  reduceMotion: boolean;
  glass: GlassStyle;
}

export function useTheme(): Theme {
  const { theme, glass } = useSettings();
  const reduceMotion = useReducedMotion();
  return useMemo(
    () => ({ name: theme, c: PALETTES[theme], space, radius, size, text, motion, reduceMotion, glass }),
    [theme, glass, reduceMotion]
  );
}

/** Styles that follow the theme: `const useStyles = makeStyles((t) => ({...}))`, then `const s = useStyles()`. */
export function makeStyles<T>(fn: (t: Theme) => T): () => T {
  const cache = new Map<string, T>();
  return function useStyles() {
    const t = useTheme();
    const key = `${t.name}|${t.glass}|${t.reduceMotion}`;
    let styles = cache.get(key);
    if (!styles) {
      styles = fn(t);
      cache.set(key, styles);
    }
    return styles;
  };
}
