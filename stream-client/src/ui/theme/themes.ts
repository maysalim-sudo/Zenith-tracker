// Zenith Streaming's three themes. Zenith is the family palette from
// DESIGN.md; Velvet and Noir take the same slots, with surface-3/4 and the
// glass base stepped up from surface-2 the way Zenith's are.

export type ThemeName = 'zenith' | 'velvet' | 'noir';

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
  velvet: {
    ...ink,
    accent: '#FF5C6C',
    onAccent: '#2A0006',
    page: '#0B0708',
    surface1: '#160D0F',
    surface2: '#201316',
    surface3: '#2B1B1F',
    surface4: '#382429',
    glow: '#C2283A',
    glassBase: '#170E10',
  },
  noir: {
    ...ink,
    accent: '#F2F2F2',
    onAccent: '#000000',
    page: '#000000',
    surface1: '#0C0C0C',
    surface2: '#161616',
    surface3: '#202020',
    surface4: '#2C2C2C',
    glow: '#777777',
    glassBase: '#0E0E0E',
  },
};

export const THEME_NAMES: ThemeName[] = ['zenith', 'velvet', 'noir'];
export const THEME_LABELS: Record<ThemeName, string> = { zenith: 'Zenith', velvet: 'Velvet', noir: 'Noir' };
export const DEFAULT_THEME: ThemeName = 'zenith';
