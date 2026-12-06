import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';
import { UP_NEXT_SORTS, usePrefs } from '@/store/prefs';
import { makeStyles, useTheme } from '@/ui/theme';

/** Sort order for Up Next. Picking one applies it and closes the sheet. */
export default function SortSheet() {
  const t = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const sort = usePrefs((s) => s.upNextSort);
  const setSort = usePrefs((s) => s.setUpNextSort);

  return (
    <View style={[styles.sheet, { paddingBottom: insets.bottom + t.space.lg }]}>
      <Text variant="micro" tone="muted" style={{ marginBottom: t.space.sm, marginLeft: t.space.sm }}>
        Sort by
      </Text>
      {UP_NEXT_SORTS.map((o) => {
        const active = o.value === sort;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              Haptics.selectionAsync();
              setSort(o.value);
              router.back();
            }}
            style={({ pressed }) => [styles.option, active && styles.active, pressed && !active && styles.pressed]}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
          >
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              {o.label}
            </Text>
            {active && <Ionicons name="checkmark" size={20} color={t.c.accent} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  sheet: { backgroundColor: t.c.surface2, padding: t.space.lg, paddingTop: t.space.xxl + 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    paddingHorizontal: t.space.lg,
    borderRadius: t.radius.card,
  },
  active: { backgroundColor: t.c.surface3 },
  pressed: { backgroundColor: t.c.fillPressed },
})
);
