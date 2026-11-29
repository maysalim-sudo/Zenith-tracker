// Copied from zenith-client/src/data/positions.ts — keep the two in step when the API changes.
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { api } from '@/lib/api';
import type { MediaType, PlaybackPosition } from '@/lib/types';
import { STREAMING_SCHEME } from '@/lib/watchLink';
import { useSession } from '@/store/session';

// Where you stopped watching in Zenith Streaming, saved on the server. Only
// signed-in users have positions: guests never watch in Streaming.

const FRESH = 60_000;

export function useTitlePositions(mediaType: MediaType, tmdbId: number) {
  const signedIn = useSession((s) => !!s.user);
  return useQuery({
    queryKey: ['positions', mediaType, tmdbId],
    enabled: signedIn && tmdbId > 0,
    staleTime: FRESH,
    queryFn: ({ signal }) => api<{ positions: PlaybackPosition[] }>(`/positions?tmdbId=${tmdbId}&mediaType=${mediaType}`, { signal }).then((r) => r.positions),
  });
}

export function useRecentPositions() {
  const signedIn = useSession((s) => !!s.user);
  return useQuery({
    queryKey: ['positions', 'recent'],
    enabled: signedIn,
    staleTime: FRESH,
    queryFn: ({ signal }) => api<{ positions: PlaybackPosition[] }>('/positions/recent?limit=50', { signal }).then((r) => r.positions),
  });
}

/** The position for one episode (or a movie: no season/episode) from a list. */
export function positionFor(list: PlaybackPosition[] | undefined, mediaType: MediaType, tmdbId: number, season?: number, episode?: number) {
  return list?.find(
    (p) =>
      p.tmdbId === tmdbId &&
      p.mediaType === mediaType &&
      (mediaType === 'movie' || (p.season === season && p.episode === episode))
  );
}

/** Whether Zenith Streaming is on this phone (checked again when the app comes back). */
export function useStreamingInstalled() {
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const check = () => Linking.canOpenURL(`${STREAMING_SCHEME}://`).then(setInstalled, () => setInstalled(false));
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => sub.remove();
  }, []);
  return installed;
}
