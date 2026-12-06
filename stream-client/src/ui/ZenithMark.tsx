import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { THEMES, type ThemeName } from './theme';

// Ring colours per theme, the same as scripts/gen-icons.mjs draws for the launcher.
const RING: Record<ThemeName, string> = { zenith: '#0F2A28', velvet: '#3A1218', noir: '#262626' };
const PLAY: Record<ThemeName, string> = { zenith: '#FFFFFF', velvet: '#FFFFFF', noir: '#8E8E93' };

/** The Zenith Streaming logo in a theme's colours: the Z, the family ring and the play mark. */
export function ZenithMark({ theme, size }: { theme: ThemeName; size: number }) {
  const c = THEMES[theme];
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityElementsHidden>
      <Rect width={120} height={120} rx={28} fill={c.page} />
      <Circle cx={60} cy={60} r={46} stroke={RING[theme]} strokeWidth={4} fill="none" />
      <Path d="M38 38H74L42 82H82" stroke={c.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M80 30.5L92 38L80 45.5Z" fill={PLAY[theme]} stroke={PLAY[theme]} strokeWidth={3} strokeLinejoin="round" />
    </Svg>
  );
}
