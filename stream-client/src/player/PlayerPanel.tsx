import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Captions, Check, Gauge, MonitorPlay, Server, SlidersHorizontal, X } from 'lucide-react-native';
import { chrome } from './chrome';
import { Switch as ZSwitch } from '@/ui/kit/Switch';
import { hexAlpha } from '@/ui/kit/Glass';
import { makeStyles, useTheme } from '@/ui/theme';

// The player's settings in one place — server, subtitles, speed and more —
// instead of a sheet per menu. In fullscreen it slides in from the right
// and leaves the picture in view; on the small player it's a bottom sheet.

export type PanelTab = 'server' | 'quality' | 'subtitles' | 'speed' | 'more';

export interface PanelData {
  servers: { name: string; selected: boolean }[];
  tracks: { label: string; language?: string; selected: boolean }[];
  subtitlesOff: boolean;
  /** The server's qualities, best first; empty when it has no choice. */
  qualities: string[];
  quality: string;
  speeds: number[];
  rate: number;
  serverControls: boolean;
  gestures: boolean;
}

export interface PanelActions {
  pickServer(index: number): void;
  pickTrack(index: number): void;
  pickQuality(quality: string): void;
  pickSpeed(rate: number): void;
  setServerControls(on: boolean): void;
  setGestures(on: boolean): void;
}

const TABS: { key: PanelTab; label: string; icon: typeof Server }[] = [
  { key: 'server', label: 'Server', icon: Server },
  { key: 'quality', label: 'Quality', icon: MonitorPlay },
  { key: 'subtitles', label: 'Subtitles', icon: Captions },
  { key: 'speed', label: 'Speed', icon: Gauge },
  { key: 'more', label: 'More', icon: SlidersHorizontal },
];

export default function PlayerPanel({
  open,
  tab,
  fullscreen,
  data,
  actions,
  onTab,
  onClose,
}: {
  open: boolean;
  tab: PanelTab;
  fullscreen: boolean;
  data: PanelData;
  actions: PanelActions;
  onTab: (tab: PanelTab) => void;
  onClose: () => void;
}) {
  const t = useTheme();
  const styles = useStyles();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const shown = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) setMounted(true);
    Animated.timing(shown, { toValue: open ? 1 : 0, duration: open ? 220 : 160, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(({ finished }) => {
      if (finished && !open) setMounted(false);
    });
  }, [open, shown]);

  const body = <PanelBody tab={tab} data={data} actions={actions} onTab={onTab} onClose={onClose} compact={fullscreen} />;

  if (fullscreen) {
    if (!mounted) return null;
    const panelWidth = Math.min(400, Math.max(300, width * 0.4));
    return (
      <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
        {/* The picture stays in view; a tap on it closes the panel. */}
        <Animated.View style={[StyleSheet.absoluteFill, styles.dim, { opacity: shown }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close settings" />
        </Animated.View>
        <Animated.View
          style={[
            styles.side,
            { width: panelWidth + insets.right, paddingRight: insets.right, paddingTop: Math.max(insets.top, t.space.md), paddingBottom: Math.max(insets.bottom, t.space.md) },
            { transform: [{ translateX: shown.interpolate({ inputRange: [0, 1], outputRange: [panelWidth + insets.right, 0] }) }] },
          ]}
        >
          {body}
        </Animated.View>
      </View>
    );
  }

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close settings" />
      <View style={[styles.sheet, { maxHeight: height * 0.72, paddingBottom: insets.bottom + t.space.md }]}>
        <View style={styles.handle} />
        {body}
      </View>
    </Modal>
  );
}

function PanelBody({
  tab,
  data,
  actions,
  onTab,
  onClose,
  compact,
}: {
  tab: PanelTab;
  data: PanelData;
  actions: PanelActions;
  onTab: (tab: PanelTab) => void;
  onClose: () => void;
  compact: boolean;
}) {
  const t = useTheme();
  const styles = useStyles();
  const tabs = TABS.filter((t) => (t.key !== 'subtitles' || data.tracks.length > 0) && (t.key !== 'quality' || data.qualities.length > 1));
  return (
    <View style={{ flexShrink: 1 }}>
      <View style={styles.header}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {tabs.map((t) => {
            const active = t.key === tab;
            const Icon = t.icon;
            return (
              <Pressable key={t.key} onPress={() => onTab(t.key)} style={[styles.tab, active && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: active }}>
                <Icon size={15} color={active ? chrome.black : chrome.white90} />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable onPress={onClose} hitSlop={10} style={styles.close} accessibilityLabel="Close settings">
          <X size={18} color={chrome.white90} />
        </Pressable>
      </View>

      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: t.space.sm }} bounces={false}>
        {tab === 'server' && (
          <>
            <Text style={styles.hint}>If it doesn’t play, another server usually does. Zenith also switches by itself.</Text>
            {data.servers.map((s, i) => (
              <Row key={s.name} label={s.name} selected={s.selected} tag={s.selected ? 'Playing' : undefined} onPress={() => actions.pickServer(i)} compact={compact} />
            ))}
          </>
        )}

        {tab === 'quality' && (
          <>
            <Text style={styles.hint}>What this server offers. Auto changes with your connection.</Text>
            <Row label="Auto" selected={data.quality === 'auto'} onPress={() => actions.pickQuality('auto')} compact={compact} />
            {data.qualities.map((q) => (
              <Row key={q} label={q} tag={Number.parseInt(q, 10) >= 720 ? 'HD' : undefined} selected={data.quality === q} onPress={() => actions.pickQuality(q)} compact={compact} />
            ))}
          </>
        )}

        {tab === 'subtitles' && (
          <>
            <Row label="Off" selected={data.subtitlesOff} onPress={() => actions.pickTrack(-1)} compact={compact} />
            {data.tracks.map((t, i) => (
              <Row key={`${i}-${t.label}`} label={t.label} tag={t.language} selected={t.selected} onPress={() => actions.pickTrack(i)} compact={compact} />
            ))}
          </>
        )}

        {tab === 'speed' && (
          <View style={styles.speedGrid}>
            {data.speeds.map((s) => {
              const active = s === data.rate;
              return (
                <Pressable key={s} onPress={() => actions.pickSpeed(s)} style={[styles.speed, active && styles.speedActive]} accessibilityState={{ selected: active }}>
                  <Text style={[styles.speedText, active && styles.speedTextActive]}>{s === 1 ? 'Normal' : `${s}×`}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {tab === 'more' && (
          <>
          <View style={styles.switchRow}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.rowLabel}>Gestures</Text>
              <Text style={styles.rowDetail}>Double-tap the sides to skip 10 s; in fullscreen, swipe up and down on the left for brightness, on the right for volume.</Text>
            </View>
            <ZSwitch label="Gestures" value={data.gestures} onValueChange={actions.setGestures} />
          </View>
          <View style={styles.switchRow}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.rowLabel}>Server’s own controls</Text>
              <Text style={styles.rowDetail}>Shows the server’s menus instead of Zenith’s — for its qualities or its own subtitles. Its ads can come with them.</Text>
            </View>
            <ZSwitch label="Server’s own controls" value={data.serverControls} onValueChange={actions.setServerControls} />
          </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Row({ label, tag, selected, onPress, compact }: { label: string; tag?: string; selected: boolean; onPress: () => void; compact: boolean }) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.row, compact && styles.rowCompact, selected && styles.rowSelected, pressed && { backgroundColor: chrome.white10 }]}
    >
      <Text style={[styles.rowLabel, selected && { color: t.c.accent }]} numberOfLines={1}>
        {label}
      </Text>
      {tag ? (
        <View style={[styles.tag, selected && styles.tagSelected]}>
          <Text style={[styles.tagText, selected && { color: t.c.accent }]}>{tag}</Text>
        </View>
      ) : null}
      <View style={{ flex: 1 }} />
      {selected && <Check size={18} color={t.c.accent} />}
    </Pressable>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  dim: { backgroundColor: 'rgba(0,0,0,0.35)' },
  side: { position: 'absolute', top: 0, right: 0, bottom: 0, backgroundColor: 'rgba(16,16,16,0.97)', borderLeftWidth: 1, borderColor: chrome.white10, paddingLeft: t.space.md },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { backgroundColor: chrome.panel, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet, borderColor: chrome.white10, borderWidth: 1, paddingTop: t.space.sm, paddingHorizontal: t.space.md },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: chrome.white20, marginBottom: t.space.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm, marginBottom: t.space.sm },
  tabs: { gap: 6, paddingRight: t.space.sm },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: t.radius.pill, backgroundColor: chrome.white5, borderWidth: 1, borderColor: chrome.white10 },
  tabActive: { backgroundColor: t.c.accent, borderColor: t.c.accent },
  tabText: { color: chrome.white90, ...t.text.meta },
  tabTextActive: { color: chrome.black },
  close: { width: 36, height: 36, borderRadius: t.radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: chrome.white5, marginLeft: 'auto' },
  hint: { color: chrome.white70, ...t.text.caption, paddingHorizontal: t.space.sm, paddingBottom: t.space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm, minHeight: 52, paddingHorizontal: t.space.md, borderRadius: t.radius.card },
  rowCompact: { minHeight: 46 },
  rowSelected: { backgroundColor: hexAlpha(t.c.accent, 0.1) },
  rowLabel: { color: chrome.white, ...t.text.label, flexShrink: 1 },
  rowDetail: { color: chrome.white70, ...t.text.caption },
  tag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: chrome.white10 },
  tagSelected: { backgroundColor: hexAlpha(t.c.accent, 0.18) },
  tagText: { color: chrome.white70, ...t.text.badge,  },
  speedGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.space.sm, paddingHorizontal: t.space.xs, paddingTop: t.space.xs },
  speed: { minWidth: 76, height: 48, paddingHorizontal: t.space.md, borderRadius: t.radius.card, alignItems: 'center', justifyContent: 'center', backgroundColor: chrome.white5, borderWidth: 1, borderColor: chrome.white10 },
  speedActive: { backgroundColor: t.c.accent, borderColor: t.c.accent },
  speedText: { color: chrome.white, ...t.text.label },
  speedTextActive: { color: chrome.black },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: t.space.md, paddingHorizontal: t.space.sm, paddingVertical: t.space.sm },
})
);
