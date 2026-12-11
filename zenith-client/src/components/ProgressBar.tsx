import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { ease, makeStyles, useTheme, type Theme } from '@/ui/theme';

interface Props {
  value: number; // 0..1
  height?: number;
  tone?: 'teal' | 'amber' | 'muted';
  style?: StyleProp<ViewStyle>;
}

const fillsFor = (t: Theme) => ({
  teal: [t.c.accent, t.c.accent] as const,
  amber: [t.c.warn, t.c.warn] as const,
  muted: [t.c.textTertiary, t.c.textTertiary] as const,
});

/**
 * The fill is absolutely positioned and childless, so animating its width
 * lays out nothing else — and keeps the rounded end that scaleX would smear.
 */
export function ProgressBar({ value, height = 4, tone = 'teal', style }: Props) {
  const t = useTheme();
  const fills = fillsFor(t);
  const styles = useStyles();
  const [trackWidth, setTrackWidth] = useState(0);
  const width = useSharedValue(0);
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, value || 0));

  useEffect(() => {
    if (!trackWidth) return;
    const target = clamped * trackWidth;
    width.set(reduced ? target : withTiming(target, { duration: t.motion.standard, easing: ease.out }));
  }, [clamped, trackWidth, reduced, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: width.get() }));

  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2 }, style]}
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <Animated.View style={[styles.fill, { borderRadius: height / 2 }, fillStyle]}>
        <LinearGradient colors={fills[tone]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  track: { backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
})
);
