import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { makeStyles, useTheme } from '@/ui/theme';
import { PressableScale } from './PressableScale';

/**
 * The one way to add something, on every tab. Tab screens end above the tab
 * bar, so a plain bottom offset keeps it clear of the bar on every platform.
 */
export function Fab() {
  const t = useTheme();
  const styles = useStyles();
  return (
    <PressableScale
      onPress={() => router.push('/search')}
      scale={0.92}
      accessibilityRole="button"
      accessibilityLabel="Search and add a show or movie"
      style={styles.fab}
    >
      <LinearGradient colors={[t.c.accent, t.c.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
        <Ionicons name="add" size={30} color={t.c.onAccent} />
      </LinearGradient>
    </PressableScale>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  fab: {
    position: 'absolute',
    right: t.space.lg,
    bottom: t.space.lg,
    width: 60,
    height: 60,
    borderRadius: t.radius.pill,
    shadowColor: t.c.accent,
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fill: { flex: 1, borderRadius: t.radius.pill, alignItems: 'center', justifyContent: 'center' },
})
);
