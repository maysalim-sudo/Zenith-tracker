import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator } from 'react-native';
import { css } from 'react-native-reanimated';
import { cssEase, makeStyles, useTheme } from '@/ui/theme';
import { PressableScale } from './PressableScale';

interface Props {
  checked: boolean;
  onPress: () => void;
  label: string;
  busy?: boolean;
  disabled?: boolean;
  size?: number;
}

/** Round watched toggle for seasons and episodes. Fills teal when checked. */
export function CheckCircle({ checked, onPress, label, busy, disabled, size = 40 }: Props) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={busy || disabled}
      scale={0.9}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      style={[motion.circle, { width: size, height: size, borderRadius: size / 2, borderColor: disabled ? t.c.textTertiary : t.c.accent, backgroundColor: checked ? t.c.accent : 'transparent' }, disabled && motion.disabled]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={checked ? t.c.onAccent : t.c.accent} />
      ) : checked ? (
        <Ionicons name="checkmark" size={size * 0.5} color={t.c.onAccent} />
      ) : null}
    </PressableScale>
  );
}

// Reanimated's StyleSheet: the fill fades rather than snapping.
const motion = css.create({
  circle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: ['transform', 'backgroundColor'],
    transitionDuration: 160,
    transitionTimingFunction: cssEase.out,
  },
  disabled: { opacity: 0.5 },
});
