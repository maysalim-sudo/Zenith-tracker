// Copied from zenith-client/src/lib/watchLink.ts — keep the two in step when the API changes.
// Links into Zenith Streaming, and how far you got in an episode or movie.
// Pure, so tests run it; the hooks that use it live in data/positions.ts.

export const STREAMING_SCHEME = 'zenithstreaming';

/** Opens Zenith Streaming's player on that episode (or movie), resuming where you stopped. */
export function watchUrl(type: 'tv' | 'movie', id: number, season?: number, episode?: number): string {
  if (type === 'movie') return `${STREAMING_SCHEME}://play/movie/${id}`;
  return `${STREAMING_SCHEME}://play/tv/${id}?season=${season ?? 1}&episode=${episode ?? 1}`;
}

/** "32 min in", or "1 h 05 min in" from an hour. */
export function positionLabel(seconds: number): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  if (minutes < 60) return `${minutes} min in`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min in`;
}

/** How much of the bar to fill, 0–1. */
export function positionShare(seconds: number, duration: number): number {
  if (!(duration > 0)) return 0;
  return Math.min(1, Math.max(0, seconds / duration));
}
