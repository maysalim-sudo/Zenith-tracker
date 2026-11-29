import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '@/theme';

/** A yes/no question over the player. */
export function ConfirmDialog({
  visible,
  title,
  body,
  yes,
  no,
  onAnswer,
}: {
  visible: boolean;
  title: string;
  body?: string;
  yes: string;
  no: string;
  onAnswer: (yes: boolean) => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => onAnswer(false)} supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {body ? <Text style={styles.body}>{body}</Text> : null}
          <View style={styles.row}>
            <Pressable onPress={() => onAnswer(false)} style={[styles.button, styles.secondary]} accessibilityRole="button">
              <Text style={styles.secondaryText}>{no}</Text>
            </Pressable>
            <Pressable onPress={() => onAnswer(true)} style={[styles.button, styles.primary]} accessibilityRole="button">
              <Text style={styles.primaryText}>{yes}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  card: { width: '100%', maxWidth: 420, backgroundColor: colors.surface, borderRadius: radius.xl, padding: space.xl, gap: space.md, borderWidth: 1, borderColor: colors.border },
  title: { color: colors.text, ...type.title, fontSize: 19, lineHeight: 24 },
  body: { color: colors.textMuted, ...type.body },
  row: { flexDirection: 'row', gap: space.md, marginTop: space.sm },
  button: { flex: 1, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: colors.play },
  secondary: { backgroundColor: colors.surfaceRaised },
  primaryText: { color: colors.onPlay, ...type.strong },
  secondaryText: { color: colors.text, ...type.strong },
});
