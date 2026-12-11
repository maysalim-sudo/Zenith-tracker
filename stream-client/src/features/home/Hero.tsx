import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Play, Plus } from 'lucide-react-native';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { openTitle, play } from '@/components/nav';
import { backdrop, poster } from '@/lib/format';
import type { UpNextCardData } from '@/lib/home';
import type { CatalogItem, Pick } from '@/lib/types';
import { positionLabel, positionShare } from '@/lib/watchLink';
import { Button, Glass, Press, Skeleton, Txt, hexAlpha } from '@/ui/kit';
import { useTheme } from '@/ui/theme';
import { useCardDetails } from './ContinueRail';

function useHeroHeight() {
  const { width } = useWindowDimensions();
  return Math.min(560, Math.round(width * 1.2));
}

/** The big poster at the top of Home: a pick (or trending) title, full-bleed, fading into the page. */
export function PickHero({ item, label, reason, inList, onAdd }: { item: CatalogItem | Pick; label: string; reason?: string; inList: boolean; onAdd: () => void }) {
  const t = useTheme();
  const height = useHeroHeight();
  const image = backdrop(item.backdropPath, 'w1280') ?? poster(item.posterPath, 'w500');
  return (
    <Press onPress={() => openTitle(item.mediaType, item.tmdbId)} pressedFill={null} scaleTo={1} accessibilityRole="button" accessibilityLabel={`${item.title}, open`} style={{ height }}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={t.reduceMotion ? 0 : t.motion.emphasised} /> : null}
      <Fade />
      <View style={styles(t).info}>
        <Txt variant="badge" tone="accent">
          {label}
        </Txt>
        <Txt variant="display" numberOfLines={2}>
          {item.title}
        </Txt>
        <Txt variant="bodySmall" tone="secondary" numberOfLines={1}>
          {[reason ? `Because you watched ${reason}` : null, item.year, item.rating ? `★ ${item.rating}` : null].filter(Boolean).join(' · ')}
        </Txt>
        <View style={{ flexDirection: 'row', gap: t.space.sm, marginTop: t.space.md }}>
          <Button variant="play" icon={Play} label="Play" onPress={() => play(item.mediaType, item.tmdbId)} style={{ flex: 1 }} />
          <ListButton inList={inList} onAdd={onAdd} />
        </View>
      </View>
    </Press>
  );
}

/** The big poster as "pick up where you stopped". */
export function ContinueHero({ card }: { card: UpNextCardData }) {
  const t = useTheme();
  const height = useHeroHeight();
  const { title, image, code } = useCardDetails(card);
  const p = card.position;
  return (
    <Press onPress={() => openTitle(card.mediaType, card.tmdbId)} pressedFill={null} scaleTo={1} accessibilityRole="button" accessibilityLabel={`${title}, open`} style={{ height }}>
      {image ? <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={t.reduceMotion ? 0 : t.motion.emphasised} /> : null}
      <Fade />
      <View style={styles(t).info}>
        <Txt variant="badge" tone="accent">
          {p ? `Continue · ${code}` : `Up next · ${code}`}
        </Txt>
        <Txt variant="display" numberOfLines={2}>
          {title}
        </Txt>
        {p ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}>
            <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: t.c.fillSelected, overflow: 'hidden' }}>
              <View style={{ height: 4, width: `${positionShare(p.seconds, p.duration) * 100}%`, backgroundColor: t.c.accent }} />
            </View>
            <Txt variant="caption" tone="secondary">
              {positionLabel(p.seconds)}
            </Txt>
          </View>
        ) : null}
        <Button
          variant="play"
          icon={Play}
          label={p ? 'Resume' : 'Play'}
          onPress={() => play(card.mediaType, card.tmdbId, card.season, card.episode)}
          style={{ marginTop: t.space.md }}
        />
      </View>
    </Press>
  );
}

export function HeroSkeleton() {
  const t = useTheme();
  const height = useHeroHeight();
  return (
    <View style={{ height, justifyContent: 'flex-end', padding: t.space.lg, gap: t.space.sm }}>
      <Skeleton width={90} height={12} />
      <Skeleton width="70%" height={38} />
      <Skeleton width="100%" height={t.size.primaryButton} radius={t.radius.pill} style={{ marginTop: t.space.md }} />
    </View>
  );
}

function ListButton({ inList, onAdd }: { inList: boolean; onAdd: () => void }) {
  const t = useTheme();
  const Icon = inList ? Check : Plus;
  return (
    <Press onPress={onAdd} disabled={inList} pressedFill={null} accessibilityRole="button" accessibilityLabel={inList ? 'In My List' : 'Add to My List'}>
      <Glass radius={t.size.primaryButton / 2} raised style={{ height: t.size.primaryButton, paddingHorizontal: t.space.xl, flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}>
        <Icon size={t.size.icon.md} color={t.c.text} />
        <Txt variant="label">{inList ? 'In My List' : 'My List'}</Txt>
      </Glass>
    </Press>
  );
}

function Fade() {
  const t = useTheme();
  return (
    <LinearGradient
      colors={[hexAlpha(t.c.page, 0.5), 'transparent', hexAlpha(t.c.page, 0.55), hexAlpha(t.c.page, 0.9), t.c.page]}
      locations={[0, 0.22, 0.48, 0.72, 1]}
      style={StyleSheet.absoluteFill}
    />
  );
}

const styles = (t: ReturnType<typeof useTheme>) => ({
  info: { position: 'absolute' as const, left: t.space.lg, right: t.space.lg, bottom: t.space.lg, gap: t.space.xs },
});
