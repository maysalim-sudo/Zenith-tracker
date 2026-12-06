import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { DISABLED, useTheme } from '../theme';
import { splitPlacement } from './pressLayout';

export interface PressProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  /** Fill shown while pressed (default: the theme's pressed fill). Pass null for none. */
  pressedFill?: string | null;
  scaleTo?: number;
  /** Style for the outer touch area (e.g. to make it 48 tall around a 40 drawing). */
  hitStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * The family press: no ripple; it scales to 0.96 on a spring and takes the
 * pressed fill. The action fires at once — nothing waits for the animation.
 */
function split(style: StyleProp<ViewStyle>): [ViewStyle, ViewStyle] {
  return splitPlacement(StyleSheet.flatten(style)) as [ViewStyle, ViewStyle];
}

export function Press({ style, hitStyle, pressedFill, scaleTo = 0.96, disabled, onPressIn, onPressOut, children, ...rest }: PressProps) {
  const t = useTheme();
  const scale = useSharedValue(1);
  const fill = pressedFill === undefined ? t.c.fillPressed : pressedFill;
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const to = (v: number) => (t.reduceMotion ? v : withSpring(v, t.motion.springPress));
  const [outer, inner] = split(style);
  return (
    <Pressable
      {...rest}
      disabled={disabled}
      style={[outer, hitStyle]}
      onPressIn={(e) => {
        scale.value = to(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = to(1);
        onPressOut?.(e);
      }}
    >
      {({ pressed }) => (
        <Animated.View style={[inner, pressed && fill ? { backgroundColor: fill } : null, disabled && { opacity: DISABLED }, anim]}>
          {children}
        </Animated.View>
      )}
    </Pressable>
  );
}
