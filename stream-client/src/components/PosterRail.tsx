import { Image } from 'expo-image';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { poster } from '@/lib/format';
import type { CatalogItem } from '@/lib/types';
import { colors, radius, space, type } from '@/theme';
import { openTitle } from './nav';

const W = 112;
const H = 168;

/** A row of posters; endless when `onEnd` loads more. */
export function PosterRail({ title, items, onEnd }: { title: string; items: CatalogItem[]; onEnd?: () => void }) {
  if (!items.length) return null;
  return (
    <View>
      <Text style={styles.heading} numberOfLines={1}>
        {title}
      </Text>
      <FlatList
        horizontal
        data={items}
        keyExtractor={(i) => `${i.mediaType}:${i.tmdbId}`}
        renderItem={({ item }) => <PosterTile item={item} />}
        contentContainerStyle={{ paddingHorizontal: space.lg, gap: space.sm }}
        showsHorizontalScrollIndicator={false}
        onEndReachedThreshold={2}
        onEndReached={onEnd}
        initialNumToRender={6}
        windowSize={5}
      />
    </View>
  );
}

export function PosterTile({ item, width = W }: { item: CatalogItem; width?: number }) {
  const uri = poster(item.posterPath, 'w342');
  return (
    <Pressable onPress={() => openTitle(item.mediaType, item.tmdbId)} accessibilityRole="button" accessibilityLabel={item.title} style={({ pressed }) => pressed && { opacity: 0.85 }}>
      {uri ? (
        <Image source={{ uri }} style={[styles.poster, { width, height: width * 1.5 }]} contentFit="cover" transition={150} />
      ) : (
        <View style={[styles.poster, styles.blank, { width, height: width * 1.5 }]}>
          <Text style={styles.blankText} numberOfLines={3}>
            {item.title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.text, ...type.row, marginHorizontal: space.lg, marginTop: space.xl, marginBottom: space.sm },
  poster: { width: W, height: H, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  blank: { alignItems: 'center', justifyContent: 'center', padding: space.sm },
  blankText: { color: colors.textMuted, ...type.caption, textAlign: 'center' },
});
