import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Play } from 'lucide-react-native';
import { FlatList, StyleSheet, View } from 'react-native';
import { play } from '@/components/nav';
import { useMovie, useTv } from '@/data/catalog';
import { backdrop, episodeCode, poster } from '@/lib/format';
import type { UpNextCardData } from '@/lib/home';
import { positionLabel, positionShare } from '@/lib/watchLink';
import { Press, Txt } from '@/ui/kit';
import { useTheme } from '@/ui/theme';
import { chrome } from '@/player/chrome';

const CARD_W = 264;
const CARD_H = 148;

/** Continue watching: landscape cards that play or resume in one tap. */
export function ContinueRail({ cards }: { cards: UpNextCardData[] }) {
  const t = useTheme();
  if (!cards.length) return null;
  return (
    <View style={{ gap: t.space.md }}>
      <Txt variant="sectionTitle" style={{ marginHorizontal: t.space.lg }} accessibilityRole="header">
        Continue watching
      </Txt>
      <FlatList
        horizontal
        data={cards}
        keyExtractor={(c) => `${c.mediaType}:${c.tmdbId}`}
        renderItem={({ item }) => <ContinueCard card={item} />}
        contentContainerStyle={{ paddingHorizontal: t.space.lg, gap: t.space.md }}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

export function useCardDetails(card: UpNextCardData) {
  // Cards from saved positions only know the id: the title and image come from the catalog.
  const tv = useTv(!card.title && card.mediaType === 'tv' ? card.tmdbId : 0);
  const movie = useMovie(!card.title && card.mediaType === 'movie' ? card.tmdbId : 0);
  const extra = card.mediaType === 'tv' ? tv.data : movie.data;
  return {
    title: card.title || extra?.title || '',
    image: backdrop(card.backdropPath ?? extra?.backdropPath ?? null) ?? poster(card.posterPath ?? extra?.posterPath ?? null),
    code: card.mediaType === 'tv' && card.season && card.episode ? episodeCode(card.season, card.episode) : 'Movie',
  };
}

function ContinueCard({ card }: { card: UpNextCardData }) {
  const t = useTheme();
  const { title, image, code } = useCardDetails(card);
  const p = card.position;
  return (
    <Press
      onPress={() => play(card.mediaType, card.tmdbId, card.season, card.episode)}
      pressedFill={null}
      accessibilityRole="button"
      accessibilityLabel={`${p ? 'Resume' : 'Play'} ${title}, ${code}`}
      style={{ width: CARD_W, height: CARD_H, borderRadius: t.radius.card, overflow: 'hidden', backgroundColor: t.c.surface2 }}
    >
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={t.reduceMotion ? 0 : t.motion.standard} /> : null}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} locations={[0.3, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', left: t.space.md, right: t.space.md, bottom: t.space.md, flexDirection: 'row', alignItems: 'flex-end', gap: t.space.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="badge" tone="accent">
            {p ? `${code} · ${positionLabel(p.seconds)}` : code}
          </Txt>
          <Txt variant="label" numberOfLines={1}>
            {title}
          </Txt>
        </View>
        <View style={{ width: 36, height: 36, borderRadius: t.radius.pill, backgroundColor: chrome.white, alignItems: 'center', justifyContent: 'center' }}>
          <Play size={t.size.icon.sm} color={chrome.black} fill={chrome.black} />
        </View>
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: t.radius.card, borderWidth: 1, borderColor: t.c.outline }]} />
      {p ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.2)' }}>
          <View style={{ height: 3, width: `${positionShare(p.seconds, p.duration) * 100}%`, backgroundColor: t.c.accent }} />
        </View>
      ) : null}
    </Press>
  );
}
