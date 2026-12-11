// Zenith Tracker's six themes (all picked by Salim). Zenith is the family
// palette from DESIGN.md; the others take the same slots, with surface-4,
// glow and the glass base stepped the way Zenith's are.

export type ThemeName = 'zenith' | 'ink' | 'moss' | 'sakura' | 'lamplight' | 'slate';

export interface Palette {
  accent: string;
  onAccent: string;
  page: string;
  surface1: string;
  surface2: string;
  surface3: string;
  surface4: string;
  glow: string;
  glassBase: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  fillControl: string;
  fillSelected: string;
  fillPressed: string;
  outline: string;
  rim: string;
  scrim: string;
  destructive: string;
  /** "Airs soon" and other gentle warnings. */
  warn: string;
}

// Ink is shared by every theme (DESIGN.md, Colors).
const ink = {
  text: '#FAFAFA',
  textSecondary: '#8E8E93',
  textTertiary: 'rgba(250,250,250,0.32)',
  fillControl: 'rgba(250,250,250,0.10)',
  fillSelected: 'rgba(250,250,250,0.18)',
  fillPressed: 'rgba(250,250,250,0.08)',
  outline: 'rgba(250,250,250,0.12)',
  rim: 'rgba(255,255,255,0.10)',
  scrim: 'rgba(0,0,0,0.6)',
  destructive: '#FF453A',
  warn: '#F2B45C',
};

export const THEMES: Record<ThemeName, Palette> = {
  zenith: {
    ...ink,
    accent: '#4FD1C5',
    onAccent: '#00201D',
    page: '#07090A',
    surface1: '#0E1314',
    surface2: '#151C1D',
    surface3: '#1F2829',
    surface4: '#2B3537',
    glow: '#2FB7AA',
    glassBase: '#0E1415',
  },
  ink: {
    ...ink,
    accent: '#8FA8FF',
    onAccent: '#0A1640',
    page: '#070912',
    surface1: '#0D1120',
    surface2: '#141A2E',
    surface3: '#1E2640',
    surface4: '#2A324C',
    glow: '#7A8FD9',
    glassBase: '#0B0E1A',
  },
  moss: {
    ...ink,
    accent: '#7ED492',
    onAccent: '#06260F',
    page: '#070A08',
    surface1: '#0D130F',
    surface2: '#141C17',
    surface3: '#1E2922',
    surface4: '#2A352E',
    glow: '#6BB47C',
    glassBase: '#0B0F0C',
  },
  sakura: {
    ...ink,
    accent: '#FF8FB8',
    onAccent: '#3A0A1E',
    page: '#0C0709',
    surface1: '#170E12',
    surface2: '#21141A',
    surface3: '#2D1C24',
    surface4: '#392830',
    glow: '#D97A9C',
    glassBase: '#130B0E',
  },
  lamplight: {
    ...ink,
    accent: '#F6C46B',
    onAccent: '#2B1C00',
    page: '#0B0906',
    surface1: '#15110B',
    surface2: '#1E1810',
    surface3: '#2A2218',
    surface4: '#362E24',
    glow: '#D1A75B',
    glassBase: '#110E09',
  },
  slate: {
    ...ink,
    accent: '#A9C2D9',
    onAccent: '#0F1E2C',
    page: '#080A0C',
    surface1: '#0F1215',
    surface2: '#171B1F',
    surface3: '#21262C',
    surface4: '#2D3238',
    glow: '#90A5B8',
    glassBase: '#0C0F11',
  },
};

export const THEME_NAMES: ThemeName[] = ['zenith', 'ink', 'moss', 'sakura', 'lamplight', 'slate'];
export const THEME_LABELS: Record<ThemeName, string> = { zenith: 'Zenith', ink: 'Ink', moss: 'Moss', sakura: 'Sakura', lamplight: 'Lamplight', slate: 'Slate' };
export const DEFAULT_THEME: ThemeName = 'zenith';
