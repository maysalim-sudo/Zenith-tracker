import * as ScreenOrientation from 'expo-screen-orientation';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { UpNextCard } from '@/features/player/UpNextCard';
import { useMovie, useTv } from '@/data/catalog';
import { useEntry } from '@/data/library';
import { useCheckOff, useSavePosition } from '@/data/playback';
import { positionFor, useTitlePositions } from '@/data/positions';
import { shouldCheckOff } from '@/lib/checkOff';
import { episodeCode } from '@/lib/format';
import type { MediaType } from '@/lib/types';
import PlayerView from '@/player/PlayerView';
import type { PlayerState } from '@/player/types';
import { nextCountdown } from '@/player/autoplay';
import { chrome } from '@/player/chrome';
import { useSettings } from '@/store/settings';
import { Dialog } from '@/ui/kit';
import { useTheme } from '@/ui/theme';

const SAVE_EVERY_MS = 10_000;

/**
 * Plays an episode or movie fullscreen, in landscape. Resumes where you
 * stopped (saved on the server, so Zenith Tracker shows "32 min in" too),
 * checks it off in Zenith at 90 %, and goes on to the next episode.
 * zenithstreaming://play/tv/1396?season=2&episode=5 lands here.
 */
export default function PlayScreen() {
  const p = useLocalSearchParams<{ type: string; id: string; season?: string; episode?: string; autoplay?: string }>();
  const type: MediaType = p.type === 'movie' ? 'movie' : 'tv';
  const id = Number(p.id);
  const season = type === 'tv' ? Math.max(1, Number(p.season) || 1) : undefined;
  const episode = type === 'tv' ? Math.max(1, Number(p.episode) || 1) : undefined;

  const t = useTheme();
  const { player: prefs } = useSettings();
  const tv = useTv(type === 'tv' ? id : 0);
  const movie = useMovie(type === 'movie' ? id : 0);
  const details = type === 'tv' ? tv.data : movie.data;
  const { data: entry, isSuccess: entryKnown } = useEntry(type, id);
  const positions = useTitlePositions(type, id);
  const savePosition = useSavePosition();
  const checkOff = useCheckOff();

  // How many episodes each season has: for "the next episode" across seasons.
  const seasonEpisodes = useMemo(() => {
    const out: Record<number, number> = {};
    for (const s of tv.data?.seasons ?? []) if (s.seasonNumber > 0) out[s.seasonNumber] = s.episodeCount;
    return out;
  }, [tv.data]);

  const next = useMemo(() => {
    if (type !== 'tv' || !season || !episode) return null;
    if (episode < (seasonEpisodes[season] ?? 0)) return { season, episode: episode + 1 };
    if (seasonEpisodes[season + 1]) return { season: season + 1, episode: 1 };
    return null;
  }, [type, season, episode, seasonEpisodes]);

  // Landscape while playing; back to normal on the way out.
  useEffect(() => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    return () => {
      void ScreenOrientation.unlockAsync().catch(() => {});
    };
  }, []);

  // Where you are, saved every 10 s, on pause and when leaving.
  const last = useRef<{ time: number; duration: number; playing: boolean }>({ time: 0, duration: 0, playing: false });
  const lastSaved = useRef(0);
  const checked = useRef(false);
  const save = useCallback(() => {
    const { time, duration } = last.current;
    if (duration > 0) void savePosition({ tmdbId: id, mediaType: type, season, episode, seconds: time, duration });
    lastSaved.current = Date.now();
  }, [id, type, season, episode, savePosition]);

  useEffect(() => {
    checked.current = false;
    last.current = { time: 0, duration: 0, playing: false };
    return () => save(); // leaving this episode
  }, [id, season, episode, save]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s !== 'active' && save());
    return () => sub.remove();
  }, [save]);

  const [asking, setAsking] = useState<{ upTo: { season: number; episode: number }; answer: (yes: boolean) => void } | null>(null);
  const confirm = (upTo: { season: number; episode: number }) =>
    new Promise<boolean>((resolve) =>
      setAsking({
        upTo,
        answer: (yes) => {
          setAsking(null);
          resolve(yes);
        },
      })
    );

  const onState = (state: PlayerState | null) => {
    if (!state || !(state.duration > 0)) return;
    const wasPlaying = last.current.playing;
    last.current = { time: state.time, duration: state.duration, playing: state.playing };
    if (Date.now() - lastSaved.current >= SAVE_EVERY_MS || (wasPlaying && !state.playing)) save();
    if (shouldCheckOff({ done: checked.current, entryKnown, time: state.time, duration: state.duration })) {
      checked.current = true;
      save();
      void checkOff(
        entry ?? null,
        id,
        type === 'tv' ? { type: 'tv', season: season!, episode: episode! } : { type: 'movie' },
        seasonEpisodes,
        confirm
      ).catch(() => {});
    }
  };

  // At the end: with "Play next episode" on, a countdown you can cancel; otherwise only the Next button.
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => setEndedAt(null), [id, season, episode]);
  useEffect(() => {
    if (endedAt === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [endedAt]);
  const secondsLeft = endedAt === null ? null : nextCountdown(endedAt, now || endedAt);
  useEffect(() => {
    if (secondsLeft === 0) goNext();
  }, [secondsLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  const goNext = () => {
    setEndedAt(null);
    if (!next) return;
    save();
    router.setParams({ season: String(next.season), episode: String(next.episode), autoplay: '1' });
  };

  const saved = positionFor(positions.data, type, id, season, episode)?.seconds;
  // With Resume set to "Ask me", a saved spot past the first half-minute gets a question first.
  const [resumeChoice, setResumeChoice] = useState<{ key: string; from: number } | null>(null);
  const mediaKey = `${type}-${id}-${season}-${episode}`;
  const asksResume = prefs.resume === 'ask' && !!saved && saved > 30 && resumeChoice?.key !== mediaKey;
  const resumeAt = resumeChoice?.key === mediaKey ? resumeChoice.from : saved;
  // Wait for the saved position so playback starts in the right place.
  const ready = !!details && !positions.isLoading && !asksResume;

  return (
    <View style={styles.root}>
      {ready && details ? (
        <PlayerView
          key={`${type}-${id}-${season}-${episode}`}
          media={{
            type,
            id,
            title: details.title,
            posterPath: details.posterPath,
            backdropPath: details.backdropPath,
            imdbId: details.imdbId ?? null,
            season,
            episode,
            episodeTitle: type === 'tv' ? episodeCode(season!, episode!) : null,
          }}
          resumeAt={resumeAt}
          autoplay={p.autoplay === '1'}
          fullscreen
          onFullscreenChange={(on) => !on && router.back()}
          onBack={() => router.back()}
          onState={onState}
          onEnded={() => next && (prefs.autoplayNext ? setEndedAt(Date.now()) : undefined)}
          onNext={next ? goNext : undefined}
        />
      ) : (
        <ActivityIndicator color={t.c.accent} style={{ flex: 1 }} />
      )}
      {secondsLeft !== null && secondsLeft > 0 && next ? (
        <UpNextCard
          code={episodeCode(next.season, next.episode)}
          seconds={secondsLeft}
          onPlay={goNext}
          onCancel={() => setEndedAt(null)}
        />
      ) : null}
      <Dialog
        visible={asksResume}
        title={`Continue from ${formatClock(saved ?? 0)}?`}
        body={details ? `${details.title}${type === 'tv' ? ` · ${episodeCode(season!, episode!)}` : ''}` : undefined}
        yes="Continue"
        no="Start over"
        onAnswer={(yes) => setResumeChoice({ key: mediaKey, from: yes ? (saved ?? 0) : 0 })}
      />
      <Dialog
        visible={!!asking}
        title={asking ? `Mark everything up to ${episodeCode(asking.upTo.season, asking.upTo.episode)} as watched?` : ''}
        body="You skipped ahead. Zenith will check off every episode before this one too."
        yes="Mark them watched"
        no="Not now"
        onAnswer={(yes) => asking?.answer(yes)}
      />
    </View>
  );
}

function formatClock(seconds: number) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: chrome.black },
});
