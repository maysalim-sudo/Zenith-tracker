import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Play } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useMovie, useTv } from '@/data/catalog';
import { backdrop, episodeCode, poster } from '@/lib/format';
import type { UpNextCardData } from '@/lib/home';
import { positionLabel, positionShare } from '@/lib/watchLink';
import { colors, radius, space, type } from '@/theme';
import { play } from './nav';

const CARD_W = 260;
const CARD_H = 150;

/** "Up next for you": big landscape cards, ready to play or resume. */
export function UpNextRail({ cards }: { cards: UpNextCardData[] }) {
  if (!cards.length) return null;
  return (
    <View>
      <Text style={styles.heading}>Up next for you</Text>
      <FlatList
        horizontal
        data={cards}
        keyExtractor={(c) => `${c.mediaType}:${c.tmdbId}`}
        renderItem={({ item }) => <Card card={item} />}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.sm }}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

function Card({ card }: { card: UpNextCardData }) {
  // Cards from saved positions only know the id: the title and image come from the catalog.
  const tv = useTv(!card.title && card.mediaType === 'tv' ? card.tmdbId : 0);
  const movie = useMovie(!card.title && card.mediaType === 'movie' ? card.tmdbId : 0);
  const extra = card.mediaType === 'tv' ? tv.data : movie.data;
  const title = card.title || extra?.title || '';
  const image = backdrop(card.backdropPath ?? extra?.backdropPath) ?? poster(card.posterPath ?? extra?.posterPath);
  const code = card.mediaType === 'tv' && card.season && card.episode ? episodeCode(card.season, card.episode) : 'Movie';
  const p = card.position;
  return (
    <Pressable
      onPress={() => play(card.mediaType, card.tmdbId, card.season, card.episode)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
      accessibilityRole="button"
      accessibilityLabel={`${p ? 'Resume' : 'Play'} ${title} ${code}`}
    >
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} /> : null}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} locations={[0.35, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.info}>
        <Text style={styles.code}>{p ? `${code} · ${positionLabel(p.seconds)}` : code}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.button}>
          <Play size={12} color={colors.onPlay} fill={colors.onPlay} />
          <Text style={styles.buttonText}>{p ? 'Resume' : 'Play'}</Text>
        </View>
      </View>
      {p ? (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${positionShare(p.seconds, p.duration) * 100}%` }]} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.text, ...type.row, marginHorizontal: space.lg, marginTop: space.lg, marginBottom: space.sm },
  card: { width: CARD_W, height: CARD_H, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceRaised },
  info: { position: 'absolute', left: space.md, right: space.md, bottom: space.md, gap: 2 },
  code: { color: colors.teal, ...type.caption, fontWeight: '800' },
  title: { color: colors.text, ...type.strong, fontSize: 15 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginTop: 6, height: 26, paddingHorizontal: 12, borderRadius: radius.sm, backgroundColor: colors.play },
  buttonText: { color: colors.onPlay, ...type.caption, fontWeight: '800' },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.25)' },
  fill: { height: 3, backgroundColor: colors.teal },
});
