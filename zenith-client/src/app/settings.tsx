import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showAdPrivacyOptions, useAdsState } from '@/ads/consent';
import { ThemePicker } from '@/features/settings/ThemePicker';
import { signOut, useIncludeSpecials, useTraktDisconnect, useTraktStatus, useTraktSync } from '@/data/account';
import { relativeDay } from '@/lib/format';
import { GROUPS, filterSettings, type SettingId } from '@/lib/settingsIndex';
import { UP_NEXT_SORTS, usePrefs } from '@/store/prefs';
import { useSession } from '@/store/session';
import { setSettings, useSettings } from '@/store/settings';
import { Button, Dialog, EmptyState, Group, Menu, Row, SearchField, Segmented, StackRow, Switch, Txt, Icon } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL;
const STREAMING = 'zenithstreaming://';

/** Every setting, grouped, with search across all of them. */
export default function SettingsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const user = useSession((s) => s.user);
  const s = useSettings();
  const specials = useIncludeSpecials();
  const privacyOptionsRequired = useAdsState((st) => st.privacyOptionsRequired);
  const upNextKind = usePrefs((p) => p.upNextKind);
  const setUpNextKind = usePrefs((p) => p.setUpNextKind);
  const upNextSort = usePrefs((p) => p.upNextSort);
  const setUpNextSort = usePrefs((p) => p.setUpNextSort);
  const [query, setQuery] = useState('');
  const [askSignOut, setAskSignOut] = useState(false);
  const [streaming, setStreaming] = useState(false);
  useEffect(() => {
    Linking.canOpenURL(STREAMING).then(setStreaming, () => setStreaming(false));
  }, []);

  const sortLabel = UP_NEXT_SORTS.find((o) => o.value === upNextSort)?.label ?? '';
  const available: Partial<Record<SettingId, boolean>> = {
    signOut: !!user,
    streaming,
    adPrivacy: privacyOptionsRequired,
    privacyPolicy: !!PRIVACY_URL,
  };

  const rows: Record<SettingId, ReactNode> = {
    theme: (
      <StackRow key="theme" title="Theme" subtitle="The app icon changes with it when you leave the app.">
        <ThemePicker />
      </StackRow>
    ),
    glass: (
      <StackRow key="glass" title="Glass style" subtitle="How bars and buttons over pictures look.">
        <Segmented
          label="Glass style"
          value={s.glass}
          onChange={(glass) => setSettings({ glass })}
          options={[
            { value: 'glass', label: 'Glass' },
            { value: 'frost', label: 'Frost' },
            { value: 'solid', label: 'Solid' },
          ]}
        />
      </StackRow>
    ),
    posterColour: (
      <Row
        key="posterColour"
        title="Poster colour"
        subtitle="Title pages take their colour from the poster."
        right={<Switch label="Poster colour" value={s.posterColour} onValueChange={(posterColour) => setSettings({ posterColour })} />}
      />
    ),
    reduceMotion: (
      <StackRow key="reduceMotion" title="Reduce motion" subtitle="Fewer moving parts. System follows your device's setting.">
        <Segmented
          label="Reduce motion"
          value={s.reduceMotion}
          onChange={(reduceMotion) => setSettings({ reduceMotion })}
          options={[
            { value: 'system', label: 'System' },
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </StackRow>
    ),
    upNextKind: (
      <StackRow key="upNextKind" title="Show first" subtitle="Which list Up Next opens on.">
        <Segmented
          label="Show first"
          value={upNextKind}
          onChange={setUpNextKind}
          options={[
            { value: 'tv', label: 'Shows' },
            { value: 'movie', label: 'Movies' },
          ]}
        />
      </StackRow>
    ),
    upNextSort: (
      <Menu
        key="upNextSort"
        items={UP_NEXT_SORTS.map((o) => ({ label: o.label, selected: o.value === upNextSort, onPress: () => setUpNextSort(o.value) }))}
        trigger={(open) => (
          <Row
            title="Sort Up Next"
            onPress={open}
            right={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.xs }}>
                <Txt variant="bodySmall" tone="secondary">
                  {sortLabel}
                </Txt>
                <Icon name="chevron-down" size={t.size.icon.sm} color={t.c.textTertiary} />
              </View>
            }
          />
        )}
      />
    ),
    specials: (
      <Row
        key="specials"
        title="Include specials"
        subtitle="Count Season 0 extras in Up Next and progress."
        right={<Switch label="Include specials" value={specials.value} disabled={specials.pending} onValueChange={specials.set} />}
      />
    ),
    librarySort: (
      <StackRow key="librarySort" title="Sort Library">
        <Segmented
          label="Sort Library"
          value={s.librarySort}
          onChange={(librarySort) => setSettings({ librarySort })}
          options={[
            { value: 'recent', label: 'Recent' },
            { value: 'title', label: 'A–Z' },
          ]}
        />
      </StackRow>
    ),
    account: user ? (
      <Row key="account" icon="person-circle-outline" title={user.username} subtitle={user.email} />
    ) : (
      <Row
        key="account"
        icon="person-circle-outline"
        title="Sign in or create an account"
        subtitle="Back up your library and use it in every Zenith app."
        onPress={() => router.push('/auth')}
        chevron
      />
    ),
    trakt: user ? <TraktRow key="trakt" /> : <Row key="trakt" icon="sync-outline" title="Trakt sync" subtitle="Sign in to connect your Trakt account." />,
    streaming: (
      <Row key="streaming" icon="play-circle-outline" title="Open Zenith Streaming" onPress={() => Linking.openURL(STREAMING)} right={<Icon name="arrow-up-outline" size={t.size.icon.md} color={t.c.accent} />} />
    ),
    signOut: <Row key="signOut" icon="log-out-outline" title="Sign out" destructive onPress={() => setAskSignOut(true)} />,
    adPrivacy: (
      <Row
        key="adPrivacy"
        icon="shield-checkmark-outline"
        title="Ad privacy choices"
        subtitle="Change how ads may use your data."
        onPress={() => showAdPrivacyOptions().catch(() => {})}
        chevron
      />
    ),
    privacyPolicy: PRIVACY_URL ? (
      <Row key="privacyPolicy" icon="document-text-outline" title="Privacy policy" onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL)} chevron />
    ) : null,
  };

  const matches = useMemo(() => filterSettings(query), [query]);
  const groups = GROUPS.map((g) => ({
    g,
    items: matches.filter((e) => e.group === g && available[e.id] !== false && rows[e.id]).map((e) => rows[e.id]),
  })).filter((x) => x.items.length);

  return (
    <View style={{ flex: 1, backgroundColor: t.c.page }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: t.space.lg, paddingTop: insets.top + t.space.lg, paddingBottom: insets.bottom + t.space.xxxl, gap: t.space.xxl, width: '100%', maxWidth: 720, alignSelf: 'center' }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Txt variant="largeTitle" style={{ flex: 1 }} accessibilityRole="header">
            Settings
          </Txt>
          <Button variant="text" compact label="Done" onPress={() => router.back()} />
        </View>

        <SearchField value={query} onChangeText={setQuery} placeholder="Search settings" accessibilityLabel="Search settings" />

        {groups.length ? (
          groups.map(({ g, items }) => (
            <Group key={g} title={g}>
              {items}
            </Group>
          ))
        ) : (
          <EmptyState icon="search-outline" title="No setting by that name" message={`Nothing matches “${query.trim()}”. Try another word.`} />
        )}

        <Txt variant="caption" tone="tertiary" center>
          Metadata and images from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
        </Txt>
      </ScrollView>

      <Dialog
        visible={askSignOut}
        title="Sign out?"
        body="Your library stays safe in your Zenith account."
        yes="Sign out"
        no="Cancel"
        destructive
        onAnswer={(yes) => {
          setAskSignOut(false);
          if (yes) {
            signOut();
            router.back();
          }
        }}
      />
    </View>
  );
}

function syncedWhen(iso: string) {
  const d = new Date(iso);
  const day = relativeDay(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
  return day === 'Today' || day === 'Yesterday' ? day.toLowerCase() : `on ${day}`;
}

function TraktRow() {
  const t = useTheme();
  const status = useTraktStatus();
  const sync = useTraktSync();
  const disconnect = useTraktDisconnect();
  const tk = status.data;

  if (status.isLoading) return <Row icon="sync-outline" title="Trakt" right={<ActivityIndicator color={t.c.accent} />} />;
  if (!tk?.available) return <Row icon="sync-outline" title="Trakt" subtitle="Not configured on the server." />;
  if (!tk.connected) {
    return <Row icon="sync-outline" title="Connect Trakt" subtitle="Two-way sync of your watch history." onPress={() => router.push('/trakt')} chevron />;
  }
  return (
    <>
      <Row
        icon="sync-outline"
        title={`Trakt · ${tk.username ?? 'connected'}`}
        subtitle={tk.lastSyncedAt ? `Last synced ${syncedWhen(tk.lastSyncedAt)}` : 'Not synced yet'}
        right={<Button compact label="Sync now" loading={sync.isPending} onPress={() => sync.mutate()} />}
      />
      <Row
        icon="unlink-outline"
        title="Disconnect Trakt"
        onPress={() => disconnect.mutate()}
        right={disconnect.isPending ? <ActivityIndicator color={t.c.accent} /> : undefined}
      />
    </>
  );
}
