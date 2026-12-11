import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { THEMES, type ThemeName } from './theme';

// Ring colours per theme, the same as scripts/gen-icons.mjs draws for the launcher.
const RING: Record<ThemeName, string> = {
  zenith: '#173533',
  ink: '#252C46',
  moss: '#213626',
  sakura: '#412530',
  lamplight: '#3F321C',
  slate: '#2B3239',
};

/** The Zenith Tracker logo in a theme's colours: the Z, the family ring and the dot. */
export function ZenithMark({ theme, size }: { theme: ThemeName; size: number }) {
  const c = THEMES[theme];
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Rect width={120} height={120} rx={28} fill={c.page} />
      <Circle cx={60} cy={60} r={46} stroke={RING[theme]} strokeWidth={4} fill="none" />
      <Path d="M38 38H74L42 82H82" stroke={c.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx={86} cy={38} r={6} fill="#FFFFFF" />
    </Svg>
    </View>
  );
}
