import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { Press } from './Press';
import { Txt } from './Text';

type Variant = 'primary' | 'secondary' | 'text' | 'destructive' | 'play';

/**
 * Buttons by job. Primary (accent, 56 tall; one per screen), secondary
 * (surface-3, 48), text (accent words), destructive (red words on surface-2,
 * kept at 4.5:1), and play (white, for Play on posters).
 */
export function Button({
  label,
  onPress,
  variant = 'secondary',
  icon: Icon,
  loading,
  disabled,
  style,
  compact,
  accessibilityLabel,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** 40 drawn (48 touch), for buttons inside rows and cards. */
  compact?: boolean;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const bg: Record<Variant, string> = {
    primary: t.c.accent,
    secondary: t.c.surface3,
    text: 'transparent',
    destructive: t.c.surface2,
    play: '#FFFFFF',
  };
  const fg: Record<Variant, string> = {
    primary: t.c.onAccent,
    secondary: t.c.text,
    text: t.c.accent,
    destructive: t.c.destructive,
    play: '#000000',
  };
  const height = compact ? t.size.control : variant === 'primary' || variant === 'play' ? t.size.primaryButton : t.size.button;
  return (
    <Press
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      hitStyle={compact ? { minHeight: t.size.touch, justifyContent: 'center' } : undefined}
      pressedFill={variant === 'text' ? t.c.fillPressed : null}
      style={[
        styles.base,
        { height, backgroundColor: bg[variant], borderRadius: t.radius.pill, paddingHorizontal: compact ? t.space.lg : t.space.xxl, gap: t.space.sm },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg[variant]} />
      ) : (
        <View style={styles.row}>
          {Icon ? <Icon size={t.size.icon.md} color={fg[variant]} fill={variant === 'play' ? fg[variant] : 'none'} /> : null}
          <Txt variant="label" color={fg[variant]} numberOfLines={1}>
            {label}
          </Txt>
        </View>
      )}
    </Press>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
