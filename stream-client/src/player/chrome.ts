// The player's own ink: it always sits on black video, whatever the theme,
// so its chrome is white at fixed strengths. The theme gives only the accent.
export const chrome = {
  white: '#FFFFFF',
  black: '#000000',
  white5: 'rgba(255,255,255,0.05)',
  white10: 'rgba(255,255,255,0.10)',
  white20: 'rgba(255,255,255,0.20)',
  white70: 'rgba(255,255,255,0.70)',
  white90: 'rgba(255,255,255,0.90)',
  scrim: 'rgba(0,0,0,0.45)',
  scrimStrong: 'rgba(0,0,0,0.75)',
  panel: 'rgba(16,16,16,0.97)',
} as const;
