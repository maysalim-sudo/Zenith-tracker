import { useEffect, useRef } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useTheme } from '../theme';

/**
 * The liquid selection pill under a tab bar or segmented control. It lifts
 * while it travels (+9 tall), stretches with its speed (±12 %) and lands
 * flat. Reduced motion makes it snap.
 */
export function Pill({ x, width, height, color, style }: { x: number; width: number; height: number; color: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const left = useSharedValue(x);
  const lift = useSharedValue(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current || t.reduceMotion) {
      first.current = false;
      left.value = x;
      return;
    }
    left.value = withSpring(x, t.motion.pillTravel);
    lift.value = withSequence(withSpring(1, t.motion.pillLift), withSpring(0, t.motion.pillLift));
  }, [x, t.reduceMotion, left, lift, t.motion.pillTravel, t.motion.pillLift]);
  const anim = useAnimatedStyle(() => {
    const gap = Math.abs(left.value - x);
    const stretch = 1 + Math.min(0.12, gap / Math.max(width, 1) * 0.12);
    return {
      width: width * stretch,
      height: height + lift.value * 9,
      transform: [{ translateX: left.value - (width * stretch - width) / 2 }, { translateY: -lift.value * 4.5 }],
    };
  });
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, borderRadius: t.radius.pill, backgroundColor: color }, anim, style]} />;
}
