import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeOutDown, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { snacks, useSnack } from '@/store/snack';
import { useTheme } from '../theme';
import { Icon } from './Icon';
import { Txt } from './Text';

/**
 * The family snackbar: a capsule with the message, Undo and close. When it
 * can undo, an accent fill drains across it as the countdown.
 */
export function UndoBar({ bottomOffset = 0 }: { bottomOffset?: number }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const snack = useSnack();
  const left = useSharedValue(1);
  useEffect(() => {
    if (!snack) return;
    left.value = 1;
    if (snack.undo) left.value = withTiming(0, { duration: snack.ms, easing: Easing.linear });
    return () => cancelAnimation(left);
  }, [snack, left]);
  const drain = useAnimatedStyle(() => ({ width: `${left.value * 100}%` }));
  if (!snack) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: t.space.lg, right: t.space.lg, bottom: insets.bottom + bottomOffset + t.space.md, alignItems: 'center' }}>
      <Animated.View
        key={snack.id}
        entering={t.reduceMotion ? undefined : FadeInDown.duration(t.motion.standard)}
        exiting={t.reduceMotion ? undefined : FadeOutDown.duration(t.motion.fast)}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={{
          width: '100%',
          maxWidth: t.size.barMaxWidth,
          minHeight: t.size.touch,
          borderRadius: t.radius.group,
          backgroundColor: t.c.surface4,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: t.space.lg,
          gap: t.space.sm,
        }}
      >
        {snack.undo ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: t.c.fillPressed }, drain]} /> : null}
        <Txt variant="label" style={{ flex: 1, paddingVertical: t.space.md }} color={snack.tone === 'error' ? t.c.text : undefined} numberOfLines={2}>
          {snack.message}
        </Txt>
        {snack.undo ? (
          <Pressable onPress={() => snacks.undo()} hitSlop={8} accessibilityRole="button" style={{ minHeight: t.size.touch, justifyContent: 'center', paddingHorizontal: t.space.sm }}>
            <Txt variant="label" tone="accent">
              Undo
            </Txt>
          </Pressable>
        ) : null}
        <Pressable onPress={() => snacks.dismiss()} accessibilityRole="button" accessibilityLabel="Close" style={{ width: t.size.touch, height: t.size.touch, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={t.size.icon.md} color={t.c.textSecondary} />
        </Pressable>
      </Animated.View>
    </View>
  );
}
