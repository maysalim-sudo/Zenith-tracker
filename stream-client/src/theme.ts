// Legacy tokens, kept only for player/GestureLayer.tsx, which is parked until the
// gestures round. Everything else takes its look from src/ui/theme.
/**
 * Zenith Streaming's look: near-black, Zenith teal as the accent, white Play
 * buttons, bold condensed titles. Posters and backdrops lead.
 */
export const colors = {
  background: '#07090A',
  surface: '#0F1414',
  surfaceRaised: '#182020',
  border: 'rgba(255,255,255,0.08)',
  text: '#FFFFFF',
  textMuted: '#A8B4B2',
  textFaint: '#66706F',
  teal: '#4FD1C5',
  tealSoft: 'rgba(79,209,197,0.16)',
  onTeal: '#00201D',
  play: '#FFFFFF',
  onPlay: '#000000',
  glass: 'rgba(255,255,255,0.18)',
  danger: '#EF6B6B',
  amber: '#F2B45C',
  scrim: 'rgba(0,0,0,0.6)',
  // The names the player screen (written for Lwedflix's phone app) uses.
  accent: '#4FD1C5',
  foreground: '#FFFFFF',
  muted: '#A8B4B2',
  card: '#0F1414',
  white5: 'rgba(255,255,255,0.05)',
  white10: 'rgba(255,255,255,0.10)',
  white20: 'rgba(255,255,255,0.20)',
  white70: 'rgba(255,255,255,0.70)',
  white90: 'rgba(255,255,255,0.90)',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 14, xl: 20, full: 999, pill: 999 } as const;

export const type = {
  hero: { fontSize: 30, lineHeight: 32, fontWeight: '900' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, lineHeight: 26, fontWeight: '800' as const, letterSpacing: -0.3 },
  row: { fontSize: 16, lineHeight: 20, fontWeight: '800' as const },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' as const },
  strong: { fontSize: 15, lineHeight: 21, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '800' as const, letterSpacing: 1 },
};
