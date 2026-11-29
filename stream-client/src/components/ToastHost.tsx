import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToast } from '@/store/toast';
import { colors, radius, space, type } from '@/theme';

/** One message at a time, above the tab bar (or the bottom of the player). */
export function ToastHost({ bottomOffset = 64 }: { bottomOffset?: number }) {
  const insets = useSafeAreaInsets();
  const current = useToast((s) => s.toast);
  const dismiss = useToast((s) => s.dismiss);
  if (!current) return null;
  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: insets.bottom + bottomOffset }]}>
      <View style={[styles.toast, current.tone === 'error' && { borderColor: colors.danger }]} accessibilityRole="alert">
        <Text style={styles.text} numberOfLines={2}>
          {current.message}
        </Text>
        {current.action ? (
          <Pressable
            onPress={() => {
              current.action!.onPress();
              dismiss(current.id);
            }}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Text style={styles.action}>{current.action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: space.lg, right: space.lg, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    maxWidth: 480,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.lg,
    backgroundColor: '#1A2222',
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: { color: colors.text, ...type.strong, flexShrink: 1 },
  action: { color: colors.teal, ...type.strong },
});
