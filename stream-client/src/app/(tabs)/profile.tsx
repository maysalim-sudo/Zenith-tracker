import type React from 'react';
import { ArrowUpRight, ChevronDown, LogOut, SearchX } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { queryClient } from '@/data/library';
import { HomeRowsSheet } from '@/features/settings/HomeRowsSheet';
import { ThemePicker } from '@/features/settings/ThemePicker';
import { SUBTITLE_LANGUAGES } from '@/lib/labels';
import { GROUPS, filterSettings, type SettingId } from '@/lib/settingsIndex';
import { useSession } from '@/store/session';
import { setSettings, useSettings } from '@/store/settings';
import { Dialog, EmptyState, Group, Menu, Row, SearchField, Segmented, StackRow, Switch, Txt } from '@/ui/kit';
import { useContentBottomInset } from '@/ui/TabBar';
import { useTheme } from '@/ui/theme';

const TRACKER = 'zenith://';

/** Your account and every setting, grouped, with search across all of them. */
export default function Profile() {
  const t = useTheme();
  const bottom = useContentBottomInset();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);
  const s = useSettings();
  const [query, setQuery] = useState('');
  const [rowsOpen, setRowsOpen] = useState(false);
  const [askSignOut, setAskSignOut] = useState(false);
  const [askAdult, setAskAdult] = useState(false);
  const [tracker, setTracker] = useState(false);
  useEffect(() => {
    Linking.canOpenURL(TRACKER).then(setTracker, () => setTracker(false));
  }, []);

  const visible = useMemo(() => new Set(filterSettings(query).map((e) => e.id)), [query]);
  const show = (id: SettingId) => visible.has(id) && (id !== 'tracker' || tracker);
  const subtitle = SUBTITLE_LANGUAGES.find((l) => l.code === s.player.subtitleLanguage) ?? SUBTITLE_LANGUAGES[0];

  const rows: Record<SettingId, React.ReactNode> = {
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
      <StackRow key="reduceMotion" title="Reduce motion" subtitle="Fewer moving parts. System follows your phone's setting.">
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
    homeRows: <Row key="homeRows" title="Home rows" subtitle="Choose what Home shows, and in what order." onPress={() => setRowsOpen(true)} chevron />,
    hero: (
      <StackRow key="hero" title="Big poster at the top">
        <Segmented
          label="Big poster at the top"
          value={s.home.hero}
          onChange={(hero) => setSettings({ home: { hero } })}
          options={[
            { value: 'pick', label: 'A pick' },
            { value: 'continue', label: 'Continue' },
            { value: 'hidden', label: 'None' },
          ]}
        />
      </StackRow>
    ),
    adultTitles: (
      <Row
        key="adultTitles"
        title="Adult titles"
        subtitle="Shows titles marked 18+, like hentai, in Search and Browse. Only on this phone."
        right={<Switch label="Adult titles" value={s.adultTitles} onValueChange={(on) => (on ? setAskAdult(true) : setSettings({ adultTitles: false }))} />}
      />
    ),
    autoplayNext: (
      <Row
        key="autoplayNext"
        title="Play next episode"
        subtitle="Starts after a short countdown you can cancel."
        right={<Switch label="Play next episode" value={s.player.autoplayNext} onValueChange={(autoplayNext) => setSettings({ player: { autoplayNext } })} />}
      />
    ),
    subtitleLanguage: (
      <Menu
        key="subtitleLanguage"
        items={SUBTITLE_LANGUAGES.map((l) => ({
          label: l.label,
          selected: l.code === s.player.subtitleLanguage,
          onPress: () => setSettings({ player: { subtitleLanguage: l.code } }),
        }))}
        trigger={(open) => (
          <Row
            title="Subtitle language"
            subtitle="Turned on by itself when a video has it."
            onPress={open}
            right={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.xs }}>
                <Txt variant="bodySmall" tone="secondary">
                  {subtitle.label}
                </Txt>
                <ChevronDown size={t.size.icon.sm} color={t.c.textTertiary} />
              </View>
            }
          />
        )}
      />
    ),
    resume: (
      <StackRow key="resume" title="Resume" subtitle="When you open something you started before.">
        <Segmented
          label="Resume"
          value={s.player.resume}
          onChange={(resume) => setSettings({ player: { resume } })}
          options={[
            { value: 'continue', label: 'Continue' },
            { value: 'ask', label: 'Ask me' },
          ]}
        />
      </StackRow>
    ),
    quality: (
      <StackRow key="quality" title="Video quality" subtitle="Picked on servers that offer a choice. Lower saves mobile data.">
        <Segmented
          label="Video quality"
          value={s.player.quality}
          onChange={(quality) => setSettings({ player: { quality } })}
          options={[
            { value: 'auto', label: 'Auto' },
            { value: '1080p', label: '1080p' },
            { value: '720p', label: '720p' },
            { value: '480p', label: '480p' },
          ]}
        />
      </StackRow>
    ),
    gestures: (
      <Row
        key="gestures"
        title="Gestures"
        subtitle="Double-tap the sides to skip 10 s; in fullscreen, swipe the left side for brightness, the right for volume."
        right={<Switch label="Gestures" value={s.player.gestures} onValueChange={(gestures) => setSettings({ player: { gestures } })} />}
      />
    ),
    listSort: (
      <StackRow key="listSort" title="Sort My List">
        <Segmented
          label="Sort My List"
          value={s.listSort}
          onChange={(listSort) => setSettings({ listSort })}
          options={[
            { value: 'recent', label: 'Recent' },
            { value: 'added', label: 'Added' },
            { value: 'title', label: 'A–Z' },
          ]}
        />
      </StackRow>
    ),
    account: null,
    tracker: <Row key="tracker" title="Open Zenith Tracker" onPress={() => Linking.openURL(TRACKER)} right={<ArrowUpRight size={t.size.icon.md} color={t.c.accent} />} />,
    signOut: <Row key="signOut" title="Sign out" icon={LogOut} destructive onPress={() => setAskSignOut(true)} />,
  };

  const groups = GROUPS.map((g) => ({
    g,
    items: filterSettings(query)
      .filter((e) => e.group === g && show(e.id) && rows[e.id])
      .map((e) => rows[e.id]),
  })).filter((x) => x.items.length);

  const initial = (user?.username ?? '?').slice(0, 1).toUpperCase();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.c.page }} edges={['top']}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: t.space.lg, paddingTop: t.space.sm, paddingBottom: bottom, gap: t.space.xxl }}>
        <Txt variant="largeTitle" accessibilityRole="header">
          Profile
        </Txt>

        {show('account') ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.lg, padding: t.space.lg, borderRadius: t.radius.group, backgroundColor: t.c.surface2 }}>
            <View style={{ width: 56, height: 56, borderRadius: t.radius.pill, backgroundColor: t.c.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Txt variant="pageTitle" color={t.c.onAccent}>
                {initial}
              </Txt>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="rowTitle" numberOfLines={1}>
                {user?.username ?? 'Signed in'}
              </Txt>
              {user?.email ? (
                <Txt variant="bodySmall" tone="secondary" numberOfLines={1}>
                  {user.email}
                </Txt>
              ) : null}
              <Txt variant="caption" tone="secondary" style={{ marginTop: t.space.xs }}>
                What you watch here is checked off in Zenith Tracker, and both apps know where you stopped.
              </Txt>
            </View>
          </View>
        ) : null}

        <SearchField value={query} onChangeText={setQuery} placeholder="Search settings" accessibilityLabel="Search settings" />

        {groups.length ? (
          groups.map(({ g, items }) => (
            <Group key={g} title={g}>
              {items}
            </Group>
          ))
        ) : (
          <EmptyState icon={SearchX} title="No setting by that name" message={`Nothing matches “${query.trim()}”. Try another word.`} />
        )}

        <Txt variant="caption" tone="tertiary" center>
          Zenith Streaming
        </Txt>
      </ScrollView>

      <HomeRowsSheet visible={rowsOpen} onClose={() => setRowsOpen(false)} />
      <Dialog
        visible={askAdult}
        title="Show adult titles?"
        body="Titles marked 18+ will show in Search and Browse on this phone. Only turn this on if you're 18 or older."
        yes="Show them"
        no="Cancel"
        onAnswer={(yes) => {
          setAskAdult(false);
          if (yes) setSettings({ adultTitles: true });
        }}
      />
      <Dialog
        visible={askSignOut}
        title="Sign out?"
        body="Your list and progress stay in your Zenith account."
        yes="Sign out"
        no="Cancel"
        destructive
        onAnswer={(yes) => {
          setAskSignOut(false);
          if (yes) {
            signOut();
            queryClient.clear();
          }
        }}
      />
    </SafeAreaView>
  );
}

