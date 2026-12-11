import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { Txt } from './Text';
import { UndoBar } from './UndoBar';

/**
 * A bottom sheet on surface-1 with 28 top corners. It opens on a critically
 * damped spring; drag the handle down 72 (or fling it) to close.
 */
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(height);
  const fade = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      y.value = t.reduceMotion ? 0 : withSpring(0, t.motion.sheet);
      fade.value = withTiming(1, { duration: t.reduceMotion ? 0 : t.motion.standard });
    } else if (mounted) {
      fade.value = withTiming(0, { duration: t.reduceMotion ? 0 : t.motion.fast });
      y.value = withTiming(height, { duration: t.reduceMotion ? 0 : t.motion.standard }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetY: [-8, 8],
    onUpdate: (e) => {
      y.value = Math.max(0, e.translationY);
    },
    onDeactivate: (e) => {
      if (e.translationY > 72 || e.velocityY > 800) onClose();
      else y.value = withSpring(0, t.motion.sheet);
    },
  });

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const backdrop = useAnimatedStyle(() => ({ opacity: fade.value }));
  if (!mounted) return null;
  return (
    <Modal visible transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.c.scrim }, backdrop]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          styles.panel,
          { backgroundColor: t.c.surface1, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet, paddingBottom: insets.bottom + t.space.lg, maxHeight: height * 0.9 },
          panel,
        ]}
      >
        <GestureDetector gesture={pan}>
          <View style={{ paddingTop: t.space.sm, paddingBottom: t.space.md, paddingHorizontal: t.space.lg, gap: t.space.md }}>
            <View style={[styles.handle, { backgroundColor: t.c.fillSelected }]} />
            {title ? (
              <Txt variant="cardTitle" accessibilityRole="header">
                {title}
              </Txt>
            ) : null}
          </View>
        </GestureDetector>
        {children}
      </Animated.View>
      {/* A sheet sits in its own layer, above the app's Undo bar: it shows the bar itself. */}
      <UndoBar />
    </Modal>
  );
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, alignSelf: 'center', width: '100%', maxWidth: 640 },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2 },
});
