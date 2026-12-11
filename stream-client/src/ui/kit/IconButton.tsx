import type { LucideIcon } from 'lucide-react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { Glass } from './Glass';
import { Press } from './Press';

/** Drawn 40, touchable 48. `glass` floats it over pictures. */
export function IconButton({
  icon: Icon,
  label,
  onPress,
  glass,
  color,
  disabled,
  style,
}: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  glass?: boolean;
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const d = t.size.control;
  const inner = <Icon size={t.size.icon.lg - 2} color={color ?? t.c.text} />;
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={(t.size.touch - d) / 2}
      pressedFill={glass ? null : t.c.fillPressed}
      style={[{ width: d, height: d, borderRadius: d / 2, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      {glass ? (
        <Glass radius={d / 2} raised style={{ width: d, height: d, alignItems: 'center', justifyContent: 'center' }}>
          {inner}
        </Glass>
      ) : (
        inner
      )}
    </Press>
  );
}
