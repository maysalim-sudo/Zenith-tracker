import { Linking, StyleSheet, View } from 'react-native';
import { positionFor, useStreamingInstalled, useTitlePositions } from '@/data/positions';
import type { MediaType } from '@/lib/types';
import { positionLabel, positionShare, watchUrl } from '@/lib/watchLink';
import { font, makeStyles, useTheme } from '@/ui/theme';
import { Button } from './Button';
import { ProgressBar } from './ProgressBar';
import { Text } from './Text';

/**
 * Where you stopped in Zenith Streaming ("32 min in" and a bar), and a Watch
 * button that opens it there. The button only shows when Streaming is installed.
 */
export function WatchInStreaming({
  mediaType,
  tmdbId,
  season,
  episode,
  style,
}: {
  mediaType: MediaType;
  tmdbId: number;
  season?: number;
  episode?: number;
  style?: object;
}) {
  const t = useTheme();
  const styles = useStyles();
  const installed = useStreamingInstalled();
  const { data } = useTitlePositions(mediaType, tmdbId);
  const at = positionFor(data, mediaType, tmdbId, season, episode);
  if (!installed && !at) return null;
  return (
    <View style={[styles.wrap, style]}>
      {at ? (
        <View style={styles.row}>
          <Text variant="caption" tone="teal" style={{ fontFamily: font('700') }}>
            {positionLabel(at.seconds)}
          </Text>
          <ProgressBar value={positionShare(at.seconds, at.duration)} height={3} tone="teal" style={{ flex: 1 }} />
        </View>
      ) : null}
      {installed ? (
        <Button
          label={at ? 'Resume in Zenith Streaming' : 'Watch in Zenith Streaming'}
          icon="play"
          variant="secondary"
          onPress={() => Linking.openURL(watchUrl(mediaType, tmdbId, season, episode))}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) =>
  StyleSheet.create({
  wrap: { gap: t.space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm },
})
);
