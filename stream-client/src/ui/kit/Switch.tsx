import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { contrast, useTheme } from '../theme';

const TRACK_W = 64;
const TRACK_H = 28;
const THUMB_W = 40;
const THUMB_H = 24;
const PAD = 2;

/**
 * The family switch: 64 × 28 track, 40 × 24 thumb, the theme accent when on.
 * Pressing stretches the thumb ×1.18 from the edge it's leaving.
 */
export function Switch({ value, onValueChange, label, disabled }: { value: boolean; onValueChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const t = useTheme();
  const on = useSharedValue(value ? 1 : 0);
  const stretch = useSharedValue(1);
  useEffect(() => {
    on.value = t.reduceMotion ? (value ? 1 : 0) : withSpring(value ? 1 : 0, t.motion.springMove);
  }, [value, t.reduceMotion, on, t.motion.springMove]);
  const accent = t.c.accent;
  // A white knob vanishes on a near-white accent (Noir): there it takes the page colour.
  const knobOn = contrast(accent, '#FFFFFF') < 1.5 ? t.c.page : '#FFFFFF';
  const off = t.c.surface4;
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(on.value, [0, 1], [off, accent]) }));
  const thumb = useAnimatedStyle(() => {
    const w = THUMB_W * stretch.value;
    const knob = interpolateColor(on.value, [0, 1], ['#FFFFFF', knobOn]);
    const left = PAD + on.value * (TRACK_W - THUMB_W - PAD * 2);
    // Stretch away from the edge it's leaving: when on, grow to the left.
    return { width: w, backgroundColor: knob, transform: [{ translateX: left - (on.value > 0.5 ? w - THUMB_W : 0) }] };
  });
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={10}
      onPressIn={() => (stretch.value = t.reduceMotion ? 1 : withTiming(1.18, { duration: t.motion.fast }))}
      onPressOut={() => (stretch.value = t.reduceMotion ? 1 : withSpring(1, t.motion.springPress))}
      onPress={() => onValueChange(!value)}
      style={{ opacity: disabled ? 0.38 : 1 }}
    >
      <Animated.View style={[{ width: TRACK_W, height: TRACK_H, borderRadius: TRACK_H / 2, justifyContent: 'center' }, track]}>
        <Animated.View style={[{ position: 'absolute', height: THUMB_H, borderRadius: THUMB_H / 2 }, thumb]} />
      </Animated.View>
    </Pressable>
  );
}
