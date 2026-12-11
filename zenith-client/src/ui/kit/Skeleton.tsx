import { useEffect } from 'react';
import type { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme';

/** A placeholder shaped exactly like what will load; it shimmers over 1.4 s (still under reduced motion). */
export function Skeleton({ width, height, radius, style }: { width: DimensionValue; height: DimensionValue; radius?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (t.reduceMotion) return;
    pulse.value = withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(pulse);
  }, [t.reduceMotion, pulse]);
  const anim = useAnimatedStyle(() => ({ opacity: 0.55 + pulse.value * 0.45 }));
  return <Animated.View accessibilityElementsHidden style={[{ width, height, borderRadius: radius ?? t.radius.art, backgroundColor: t.c.surface2 }, anim, style]} />;
}
