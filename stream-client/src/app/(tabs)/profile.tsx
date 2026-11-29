import { ExternalLink, LogOut } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { queryClient } from '@/data/library';
import { setPlayerSettings, usePlayerSettings } from '@/player/playerSettings';
import { useSession } from '@/store/session';
import { colors, radius, space, type } from '@/theme';

const TRACKER = 'zenith://';

/** Your account, the player's settings, and a way into Zenith Tracker. */
export default function Profile() {
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);
  const { gestures } = usePlayerSettings();
  const [tracker, setTracker] = useState(false);
  useEffect(() => {
    Linking.canOpenURL(TRACKER).then(setTracker, () => setTracker(false));
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
        <Text style={styles.heading}>Profile</Text>
        <View style={styles.card}>
          <Text style={styles.name}>{user?.username ?? 'Signed in'}</Text>
          <Text style={styles.muted}>{user?.email}</Text>
          <Text style={[styles.muted, { marginTop: space.sm }]}>Everything you watch here is checked off in Zenith Tracker, and both apps know where you stopped.</Text>
        </View>

        <Text style={styles.section}>PLAYER</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.label}>Gestures</Text>
              <Text style={styles.muted}>Double-tap the sides to skip 10 s; in fullscreen, swipe the left side for brightness, the right for volume.</Text>
            </View>
            <Switch value={gestures} onValueChange={(v) => setPlayerSettings({ gestures: v })} trackColor={{ true: colors.teal, false: colors.surfaceRaised }} thumbColor="#fff" />
          </View>
        </View>

        {tracker ? (
          <Pressable onPress={() => Linking.openURL(TRACKER)} style={[styles.card, styles.row]} accessibilityRole="button">
            <Text style={[styles.label, { flex: 1 }]}>Open Zenith Tracker</Text>
            <ExternalLink size={18} color={colors.teal} />
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => {
            signOut();
            queryClient.clear();
          }}
          style={[styles.card, styles.row]}
          accessibilityRole="button"
        >
          <Text style={[styles.label, { flex: 1, color: colors.danger }]}>Sign out</Text>
          <LogOut size={18} color={colors.danger} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  heading: { color: colors.text, ...type.title },
  section: { color: colors.textFaint, ...type.label, marginBottom: -space.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  name: { color: colors.text, ...type.title, fontSize: 19 },
  label: { color: colors.text, ...type.strong },
  muted: { color: colors.textMuted, ...type.caption },
});
