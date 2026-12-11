import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles, useTheme } from '@/ui/theme';
import { PressableScale } from './PressableScale';

interface Props {
  icon: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  accessibilityLabel: string;
  tone?: 'surface' | 'glass' | 'plain';
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** 40pt visual, 44pt+ touch target via hitSlop. */
export function IconButton({ icon, onPress, accessibilityLabel, tone = 'surface', color, size = 20, style }: Props) {
  const t = useTheme();
  color = color ?? t.c.text;
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      scale={0.92}
      style={[styles.base, styles[tone], style]}
    >
      <Ionicons name={icon} size={size} color={color} />
    </PressableScale>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  base: { width: 40, height: 40, borderRadius: t.radius.pill, alignItems: 'center', justifyContent: 'center' },
  surface: { backgroundColor: t.c.surface3 },
  glass: { backgroundColor: 'rgba(14,17,17,0.6)', borderWidth: StyleSheet.hairlineWidth, borderColor: t.c.fillSelected },
  plain: {},
})
);
