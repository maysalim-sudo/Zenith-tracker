import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, ChevronLeft, Play, Plus } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { play } from '@/components/nav';
import { StatusPicker } from '@/components/StatusPicker';
import { useMovie, useSeason, useTv } from '@/data/catalog';
import { useEntry, useLibraryActions } from '@/data/library';
import { positionFor, useTitlePositions } from '@/data/positions';
import { Rail } from '@/features/home/Rail';
import { useRemoveWithUndo } from '@/features/list/useRemoveWithUndo';
import { usePosterPalette } from '@/features/title/usePosterPalette';
import { backdrop, episodeCode, poster, STATUS_LABEL, still } from '@/lib/format';
import type { PagePalette } from '@/lib/posterPalette';
import type { MediaType, TvDetails } from '@/lib/types';
import { positionLabel, positionShare } from '@/lib/watchLink';
import { toast } from '@/store/toast';
import { Button, Chip, Glass, IconButton, Press, Skeleton, Txt, hexAlpha } from '@/ui/kit';
import { useTheme } from '@/ui/theme';
import { chrome } from '@/player/chrome';

/** A show or movie: Play / Resume, My List, the episodes with where you stopped, and what's like it. The page takes its colour from the poster. */
export default function TitleScreen() {
  const t = useTheme();
  const p = useLocalSearchParams<{ type: string; id: string }>();
  const mediaType: MediaType = p.type === 'movie' ? 'movie' : 'tv';
  const id = Number(p.id);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tv = useTv(mediaType === 'tv' ? id : 0);
  const movie = useMovie(mediaType === 'movie' ? id : 0);
  const details = mediaType === 'tv' ? tv.data : movie.data;
  const { data: entry } = useEntry(mediaType, id);
  const positions = useTitlePositions(mediaType, id);
  const { add, update } = useLibraryActions();
  const removeWithUndo = useRemoveWithUndo();
  const [picking, setPicking] = useState(false);
  const pal = usePosterPalette(poster(details?.posterPath ?? null, 'w185'));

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

  // Page colours cross-fade when a new poster's colour arrives, and snap when it was already known.
  const ms = t.reduceMotion || !pal.fresh ? 0 : t.motion.emphasised;
  const pageStyle = useAnimatedStyle(() => ({ backgroundColor: withTiming(pal.page, { duration: ms }) }), [pal.page, ms]);

  const headerH = Math.min(420, Math.round(width * 0.9));
  const back = (
    <IconButton icon={ChevronLeft} label="Back" glass onPress={() => router.back()} style={{ position: 'absolute', left: t.space.lg, top: insets.top + t.space.sm }} />
  );

  if (!details) {
    return (
      <View style={{ flex: 1, backgroundColor: t.c.page }}>
        <Skeleton width="100%" height={headerH} radius={0} />
        <View style={{ padding: t.space.lg, gap: t.space.md }}>
          <Skeleton width="70%" height={34} />
          <Skeleton width="45%" height={14} />
          <Skeleton width="100%" height={t.size.primaryButton} radius={t.radius.pill} />
          <Skeleton width="100%" height={64} />
        </View>
        {back}
      </View>
    );
  }

  const image = backdrop(details.backdropPath, 'w1280') ?? poster(details.posterPath, 'w500');
  const code = mediaType === 'tv' && nextEp ? ` ${episodeCode(nextEp.season, nextEp.episode)}` : '';
  const playLabel = `${resume ? 'Resume' : 'Play'}${code}${resume ? ` · ${positionLabel(resume.seconds)}` : ''}`;
  const listLabel = entry ? (mediaType === 'movie' && entry.isWatched ? 'Watched' : STATUS_LABEL[entry.status]) : 'My List';

  return (
    <Animated.View style={[{ flex: 1 }, pageStyle]}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + t.space.huge }}>
        <View style={{ height: headerH }}>
          {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={t.reduceMotion ? 0 : t.motion.emphasised} /> : null}
          <LinearGradient colors={[hexAlpha(pal.page, 0.45), 'transparent', pal.page]} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
        </View>
        <View style={{ paddingHorizontal: t.space.lg, marginTop: -t.space.huge, gap: t.space.sm }}>
          <Txt variant="display" color={pal.text}>
            {details.title}
          </Txt>
          <Txt variant="bodySmall" color={hexAlpha(pal.text, 0.72)}>
            {[details.year, details.rating ? `★ ${details.rating}` : null, ...details.genres.slice(0, 3)].filter(Boolean).join(' · ')}
          </Txt>
          <Button variant="play" icon={Play} label={playLabel} onPress={() => play(mediaType, id, nextEp?.season, nextEp?.episode)} style={{ marginTop: t.space.md }} />
          {resume ? (
            <View style={{ height: 4, borderRadius: 2, backgroundColor: hexAlpha(pal.text, 0.18), overflow: 'hidden' }}>
              <View style={{ height: 4, width: `${positionShare(resume.seconds, resume.duration) * 100}%`, backgroundColor: pal.accent }} />
            </View>
          ) : null}
          <Press
            pressedFill={null}
            onPress={() =>
              entry ? setPicking(true) : add.mutate({ tmdbId: id, mediaType, status: 'plan_to_watch' }, { onSuccess: () => toast.success('Added to My List') })
            }
            accessibilityRole="button"
            accessibilityLabel={entry ? `Status: ${listLabel}. Change` : 'Add to My List'}
          >
            <Glass radius={t.size.button / 2} style={{ height: t.size.button, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t.space.sm }}>
              {entry ? <Check size={t.size.icon.md} color={pal.accent} /> : <Plus size={t.size.icon.md} color={pal.text} />}
              <Txt variant="label" color={pal.text}>
                {listLabel}
              </Txt>
            </Glass>
          </Press>
          {details.overview ? (
            <Txt variant="body" color={hexAlpha(pal.text, 0.78)} style={{ marginTop: t.space.sm }}>
              {details.overview}
            </Txt>
          ) : null}
        </View>

        {mediaType === 'tv' ? (
          <Episodes
            id={id}
            pal={pal}
            seasons={((details as TvDetails).seasons ?? []).filter((s) => s.seasonNumber > 0).map((s) => s.seasonNumber)}
            season={shownSeason}
            onSeason={setSeason}
            progress={entry?.progress ?? null}
            positions={positions.data}
          />
        ) : null}

        <View style={{ marginTop: t.space.xxxl }}>
          <Rail title="You may also like" items={details.recommendations} />
        </View>
      </ScrollView>
      {back}

      {entry ? (
        <StatusPicker
          visible={picking}
          title={details.title}
          current={entry.status}
          onClose={() => setPicking(false)}
          onPick={(s) => {
            setPicking(false);
            update.mutate({ item: entry, patch: { status: s } });
          }}
          onRemove={() => {
            setPicking(false);
            removeWithUndo(entry);
          }}
        />
      ) : null}
    </Animated.View>
  );
}

function Episodes({
  id,
  pal,
  seasons,
  season,
  onSeason,
  progress,
  positions,
}: {
  id: number;
  pal: PagePalette;
  seasons: number[];
  season: number;
  onSeason: (s: number) => void;
  progress: { season: number; episode: number } | null;
  positions: ReturnType<typeof useTitlePositions>['data'];
}) {
  const t = useTheme();
  const data = useSeason(id, season);
  const [shown, setShown] = useState(season);
  useEffect(() => setShown(season), [season]);
  return (
    <View style={{ marginTop: t.space.xxxl, gap: t.space.md }}>
      <Txt variant="sectionTitle" color={pal.text} style={{ marginHorizontal: t.space.lg }} accessibilityRole="header">
        Episodes
      </Txt>
      {seasons.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.space.sm, paddingHorizontal: t.space.lg }}>
          {seasons.map((s) => (
            <Chip key={s} label={`Season ${s}`} selected={s === shown} onPress={() => onSeason(s)} accent={pal.accent} onAccent={pal.page} />
          ))}
        </ScrollView>
      ) : null}
      <View style={{ marginHorizontal: t.space.lg, borderRadius: t.radius.group, backgroundColor: pal.raised, overflow: 'hidden' }}>
        {data.isLoading
          ? [0, 1, 2].map((i) => (
              <View key={i} style={{ flexDirection: 'row', gap: t.space.md, padding: t.space.md }}>
                <Skeleton width={128} height={72} />
                <View style={{ flex: 1, gap: t.space.sm, justifyContent: 'center' }}>
                  <Skeleton width="40%" height={12} />
                  <Skeleton width="80%" height={14} />
                </View>
              </View>
            ))
          : (data.data?.episodes ?? []).map((e, i) => {
              const watched = !!progress && (progress.season > season || (progress.season === season && progress.episode >= e.episodeNumber));
              const at = positionFor(positions, 'tv', id, season, e.episodeNumber);
              const img = still(e.stillPath);
              return (
                <View key={e.episodeNumber}>
                  {i > 0 ? <View style={{ height: t.size.hairline, backgroundColor: hexAlpha(pal.text, 0.12), marginLeft: t.space.md + 128 + t.space.md }} /> : null}
                  <Press
                    onPress={() => play('tv', id, season, e.episodeNumber)}
                    scaleTo={0.99}
                    accessibilityRole="button"
                    accessibilityLabel={`Play ${episodeCode(season, e.episodeNumber)} ${e.name}${watched ? ', watched' : ''}`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md, padding: t.space.md }}
                  >
                    <View style={{ width: 128, height: 72, borderRadius: t.radius.art, overflow: 'hidden', backgroundColor: hexAlpha(pal.text, 0.08), alignItems: 'center', justifyContent: 'center' }}>
                      {img ? <Image source={{ uri: img }} style={StyleSheet.absoluteFill} contentFit="cover" transition={t.reduceMotion ? 0 : t.motion.standard} /> : null}
                      <View style={{ width: 32, height: 32, borderRadius: t.radius.pill, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}>
                        <Play size={t.size.icon.sm} color={chrome.white} fill={chrome.white} />
                      </View>
                      {at ? (
                        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.25)' }}>
                          <View style={{ height: 3, width: `${positionShare(at.seconds, at.duration) * 100}%`, backgroundColor: pal.accent }} />
                        </View>
                      ) : null}
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Txt variant="badge" color={pal.accent}>
                        {episodeCode(season, e.episodeNumber)}
                        {at ? ` · ${positionLabel(at.seconds)}` : ''}
                      </Txt>
                      <Txt variant="label" color={pal.text} numberOfLines={2}>
                        {e.name}
                      </Txt>
                    </View>
                    {watched ? <Check size={t.size.icon.md} color={pal.accent} /> : null}
                  </Press>
                </View>
              );
            })}
      </View>
    </View>
  );
}
