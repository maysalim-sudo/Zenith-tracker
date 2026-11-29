import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, ChevronLeft, Play, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { play } from '@/components/nav';
import { PosterRail } from '@/components/PosterRail';
import { StatusPicker } from '@/components/StatusPicker';
import { useMovie, useSeason, useTv } from '@/data/catalog';
import { useEntry, useLibraryActions } from '@/data/library';
import { positionFor, useTitlePositions } from '@/data/positions';
import { backdrop, episodeCode, poster, STATUS_LABEL, still } from '@/lib/format';
import type { MediaType, TvDetails } from '@/lib/types';
import { positionLabel, positionShare } from '@/lib/watchLink';
import { toast } from '@/store/toast';
import { colors, radius, space, type } from '@/theme';

/** A show or movie: Play / Resume, My list, the episodes with where you stopped, and what's like it. */
export default function TitleScreen() {
  const p = useLocalSearchParams<{ type: string; id: string }>();
  const mediaType: MediaType = p.type === 'movie' ? 'movie' : 'tv';
  const id = Number(p.id);
  const insets = useSafeAreaInsets();
  const tv = useTv(mediaType === 'tv' ? id : 0);
  const movie = useMovie(mediaType === 'movie' ? id : 0);
  const details = mediaType === 'tv' ? tv.data : movie.data;
  const { data: entry } = useEntry(mediaType, id);
  const positions = useTitlePositions(mediaType, id);
  const { add, update, remove } = useLibraryActions();
  const [picking, setPicking] = useState(false);

  // Shows: the next episode after your progress; movies: the movie.
  const nextEp = useMemo(() => {
    if (mediaType !== 'tv') return null;
    const seasons = ((details as TvDetails | undefined)?.seasons ?? []).filter((s) => s.seasonNumber > 0);
    const prog = entry?.progress ?? { season: 1, episode: 0 };
    const cur = seasons.find((s) => s.seasonNumber === prog.season);
    if (cur && prog.episode < cur.episodeCount) return { season: prog.season, episode: prog.episode + 1 };
    const nextSeason = seasons.find((s) => s.seasonNumber > prog.season);
    return nextSeason ? { season: nextSeason.seasonNumber, episode: 1 } : { season: Math.max(1, prog.season), episode: Math.max(1, prog.episode) };
  }, [mediaType, details, entry]);
  const resume = positionFor(positions.data, mediaType, id, nextEp?.season, nextEp?.episode);
  const [season, setSeason] = useState<number | null>(null);
  const shownSeason = season ?? nextEp?.season ?? 1;

  if (!details) {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.teal} />
      </View>
    );
  }

  const image = backdrop(details.backdropPath, 'w1280') ?? poster(details.posterPath, 'w500');
  const playLabel = mediaType === 'tv' && nextEp ? `${resume ? 'Resume' : 'Play'} ${episodeCode(nextEp.season, nextEp.episode)}` : resume ? 'Resume' : 'Play';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl * 2 }}>
        <View style={styles.header}>
          {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} /> : null}
          <LinearGradient colors={['rgba(7,9,10,0.5)', 'transparent', colors.background]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{details.title}</Text>
          <Text style={styles.meta}>{[details.year, details.rating ? `★ ${details.rating}` : null, ...details.genres.slice(0, 3)].filter(Boolean).join(' · ')}</Text>

          <Pressable onPress={() => play(mediaType, id, nextEp?.season, nextEp?.episode)} style={({ pressed }) => [styles.play, pressed && { opacity: 0.85 }]} accessibilityRole="button">
            <Play size={18} color={colors.onPlay} fill={colors.onPlay} />
            <Text style={styles.playText}>
              {playLabel}
              {resume ? ` · ${positionLabel(resume.seconds)}` : ''}
            </Text>
          </Pressable>
          {resume ? (
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${positionShare(resume.seconds, resume.duration) * 100}%` }]} />
            </View>
          ) : null}

          {entry ? (
            <Pressable onPress={() => setPicking(true)} style={styles.listButton} accessibilityRole="button">
              <Check size={18} color={colors.teal} />
              <Text style={styles.listText}>{mediaType === 'movie' && entry.isWatched ? 'Watched' : STATUS_LABEL[entry.status]}</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() =>
                add.mutate({ tmdbId: id, mediaType, status: 'plan_to_watch' }, { onSuccess: () => toast.success('Added to My list') })
              }
              style={styles.listButton}
              accessibilityRole="button"
            >
              <Plus size={18} color={colors.text} />
              <Text style={styles.listText}>My list</Text>
            </Pressable>
          )}

          {details.overview ? <Text style={styles.overview}>{details.overview}</Text> : null}
        </View>

        {mediaType === 'tv' ? (
          <Episodes
            id={id}
            seasons={((details as TvDetails).seasons ?? []).filter((s) => s.seasonNumber > 0).map((s) => s.seasonNumber)}
            season={shownSeason}
            onSeason={setSeason}
            progress={entry?.progress ?? null}
            positions={positions.data}
          />
        ) : null}

        <PosterRail title="You may also like" items={details.recommendations} />
      </ScrollView>

      <Pressable onPress={() => router.back()} style={[styles.back, { top: insets.top + space.sm }]} accessibilityRole="button" accessibilityLabel="Back">
        <ChevronLeft size={24} color={colors.text} />
      </Pressable>

      {entry ? (
        <StatusPicker
          visible={picking}
          current={entry.status}
          onClose={() => setPicking(false)}
          onPick={(s) => {
            setPicking(false);
            update.mutate({ item: entry, patch: { status: s } });
          }}
          onRemove={() => {
            setPicking(false);
            remove.mutate(entry, { onSuccess: () => toast.show('Removed from My list') });
          }}
        />
      ) : null}
    </View>
  );
}

function Episodes({
  id,
  seasons,
  season,
  onSeason,
  progress,
  positions,
}: {
  id: number;
  seasons: number[];
  season: number;
  onSeason: (s: number) => void;
  progress: { season: number; episode: number } | null;
  positions: ReturnType<typeof useTitlePositions>['data'];
}) {
  const data = useSeason(id, season);
  return (
    <View style={{ marginTop: space.lg }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seasons}>
        {seasons.map((s) => (
          <Pressable key={s} onPress={() => onSeason(s)} style={[styles.seasonChip, s === season && styles.seasonOn]} accessibilityRole="button">
            <Text style={[styles.seasonText, s === season && { color: colors.onTeal }]}>Season {s}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {data.isLoading ? <ActivityIndicator color={colors.teal} style={{ margin: space.xl }} /> : null}
      {(data.data?.episodes ?? []).map((e) => {
        const watched = !!progress && (progress.season > season || (progress.season === season && progress.episode >= e.episodeNumber));
        const at = positionFor(positions, 'tv', id, season, e.episodeNumber);
        const img = still(e.stillPath);
        return (
          <Pressable key={e.episodeNumber} onPress={() => play('tv', id, season, e.episodeNumber)} style={({ pressed }) => [styles.episode, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel={`Play ${episodeCode(season, e.episodeNumber)} ${e.name}`}>
            <View style={styles.still}>
              {img ? <Image source={{ uri: img }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} /> : null}
              <View style={styles.stillPlay}>
                <Play size={16} color="#fff" fill="#fff" />
              </View>
              {at ? (
                <View style={styles.stillTrack}>
                  <View style={[styles.fill, { width: `${positionShare(at.seconds, at.duration) * 100}%` }]} />
                </View>
              ) : null}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.epCode}>
                {episodeCode(season, e.episodeNumber)}
                {at ? ` · ${positionLabel(at.seconds)}` : ''}
              </Text>
              <Text style={styles.epName} numberOfLines={2}>
                {e.name}
              </Text>
            </View>
            {watched ? <Check size={18} color={colors.teal} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { height: 300 },
  body: { paddingHorizontal: space.lg, marginTop: -60, gap: space.sm },
  title: { color: colors.text, ...type.hero },
  meta: { color: colors.textMuted, ...type.caption },
  play: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, borderRadius: radius.sm, backgroundColor: colors.play, marginTop: space.md },
  playText: { color: colors.onPlay, ...type.strong, fontSize: 16 },
  track: { height: 3, borderRadius: 2, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  fill: { height: 3, backgroundColor: colors.teal },
  listButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 44, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised },
  listText: { color: colors.text, ...type.strong },
  overview: { color: colors.textMuted, ...type.body, marginTop: space.sm },
  back: { position: 'absolute', left: space.md, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.45)' },
  seasons: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
  seasonChip: { paddingHorizontal: space.lg, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceRaised },
  seasonOn: { backgroundColor: colors.teal },
  seasonText: { color: colors.text, ...type.caption, fontWeight: '800' },
  episode: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm },
  still: { width: 128, height: 72, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  stillPlay: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  stillTrack: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.25)' },
  epCode: { color: colors.teal, ...type.caption, fontWeight: '800' },
  epName: { color: colors.text, ...type.strong },
});
