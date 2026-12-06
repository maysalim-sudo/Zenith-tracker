import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { Press } from './Press';
import { Txt } from './Text';

/**
 * A question that needs an answer: 320 wide, radius 28, centred title,
 * side-by-side answers under a hairline. Prefer an undo bar where you can.
 */
export function Dialog({
  visible,
  title,
  body,
  yes,
  no,
  destructive,
  onAnswer,
}: {
  visible: boolean;
  title: string;
  body?: string;
  yes: string;
  no: string;
  destructive?: boolean;
  onAnswer: (yes: boolean) => void;
}) {
  const t = useTheme();
  const cell = { flex: 1, minHeight: 52, alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="none" onRequestClose={() => onAnswer(false)} supportedOrientations={['portrait', 'landscape']}>
      {visible ? (
        <Animated.View entering={FadeIn.duration(t.reduceMotion ? 0 : t.motion.fast)} exiting={FadeOut.duration(t.motion.fast)} style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: t.c.scrim }]}>
          <Animated.View
            entering={t.reduceMotion ? undefined : ZoomIn.springify().damping(t.motion.popup.damping).stiffness(t.motion.popup.stiffness)}
            accessibilityViewIsModal
            accessibilityRole="alert"
            style={{ width: 320, maxWidth: '88%', borderRadius: t.radius.sheet, backgroundColor: t.c.surface3, overflow: 'hidden' }}
          >
            <View style={{ padding: t.space.xxl, gap: t.space.sm }}>
              <Txt variant="rowTitle" center>
                {title}
              </Txt>
              {body ? (
                <Txt variant="bodySmall" tone="secondary" center>
                  {body}
                </Txt>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', borderTopWidth: t.size.hairline, borderColor: t.c.outline }}>
              <Press style={cell} hitStyle={{ flex: 1 }} scaleTo={1} onPress={() => onAnswer(false)} accessibilityRole="button">
                <Txt variant="label">{no}</Txt>
              </Press>
              <View style={{ width: t.size.hairline, backgroundColor: t.c.outline }} />
              <Press style={cell} hitStyle={{ flex: 1 }} scaleTo={1} onPress={() => onAnswer(true)} accessibilityRole="button">
                <Txt variant="label" color={destructive ? t.c.destructive : t.c.accent}>
                  {yes}
                </Txt>
              </Press>
            </View>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({ center: { alignItems: 'center', justifyContent: 'center' } });
