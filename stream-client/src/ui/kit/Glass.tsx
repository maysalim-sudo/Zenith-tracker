import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

// Android's blur needs API 31+ (Android 12). Below that, Glass falls back to Frost's fill.
const canBlur = Platform.OS !== 'android' || (typeof Platform.Version === 'number' && Platform.Version >= 31);

/**
 * A glass surface in the user's chosen style: Glass (blur, rim, sheen),
 * Frost (heavier blur over the glass base) or Solid (surface-2). Where text
 * sits, `raised` thickens the fill rather than lowering contrast.
 */
export function Glass({ style, children, raised, radius }: { style?: StyleProp<ViewStyle>; children?: ReactNode; raised?: boolean; radius?: number }) {
  const t = useTheme();
  const r = radius ?? t.radius.panel;
  // Glass needs blur; without it, Frost's thicker fill stands in.
  const mode = t.glass === 'glass' && !canBlur ? 'frost' : t.glass;
  const base = t.c.glassBase;
  const shell: ViewStyle = { borderRadius: r, overflow: 'hidden', borderWidth: t.size.hairline, borderColor: t.c.rim };
  if (mode === 'solid') {
    return <View style={[shell, { backgroundColor: t.c.surface2 }, style]}>{children}</View>;
  }
  const frost = mode === 'frost';
  const fill = frost ? (raised ? 0.8 : 0.65) : raised ? 0.72 : 0.55;
  return (
    <View style={[shell, style]}>
      {canBlur ? (
        <BlurView intensity={frost ? 60 : 30} tint="dark" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />
      ) : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: hexAlpha(base, canBlur ? fill : 0.94) }]} />
      {frost ? null : (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0)']}
          locations={[0, 0.35, 1]}
          style={[StyleSheet.absoluteFill, { height: '60%' }]}
        />
      )}
      {children}
    </View>
  );
}

export function hexAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
