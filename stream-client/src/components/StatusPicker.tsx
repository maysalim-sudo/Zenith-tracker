import { Check } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { STATUS_LABEL } from '@/lib/format';
import type { Status } from '@/lib/types';
import { colors, radius, space, type } from '@/theme';

export const STATUSES: Status[] = ['watching', 'waiting', 'plan_to_watch', 'completed', 'paused', 'dropped'];

/** Pick a title's status (the same six as Zenith Tracker), or take it off the list. */
export function StatusPicker({
  visible,
  current,
  onPick,
  onRemove,
  onClose,
}: {
  visible: boolean;
  current: Status;
  onPick: (s: Status) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.sheet}>
          {STATUSES.map((s) => (
            <Pressable key={s} onPress={() => onPick(s)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceRaised }]} accessibilityRole="button">
              <Text style={[styles.label, s === current && { color: colors.teal }]}>{STATUS_LABEL[s]}</Text>
              {s === current ? <Check size={18} color={colors.teal} /> : null}
            </Pressable>
          ))}
          <Pressable onPress={onRemove} style={styles.row} accessibilityRole="button">
            <Text style={[styles.label, { color: colors.danger }]}>Remove from My list</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'center', padding: space.xl },
  sheet: { alignSelf: 'center', width: '100%', maxWidth: 380, backgroundColor: colors.surface, borderRadius: radius.xl, paddingVertical: space.sm, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 50, paddingHorizontal: space.xl },
  label: { color: colors.text, ...type.strong },
});
