import type { LibraryItem, Status } from './types';

// What happens when playback first passes 90 %: the very next episode is
// checked off on its own; jumping ahead asks first (it would mark everything
// in between); an episode you've already watched changes nothing.

export type Played = { type: 'movie' } | { type: 'tv'; season: number; episode: number };
export type Decision = { kind: 'auto' } | { kind: 'ask'; upTo: { season: number; episode: number } } | { kind: 'none' };

/** The episode after `season`/`episode`, given how many episodes each season has. */
function nextAfter(season: number, episode: number, seasonEpisodes: Record<number, number>) {
  const count = seasonEpisodes[season];
  if (season >= 1 && count !== undefined && episode >= count) return { season: season + 1, episode: 1 };
  return { season: Math.max(1, season), episode: season >= 1 ? episode + 1 : 1 };
}

const after = (a: { season: number; episode: number }, b: { season: number; episode: number }) =>
  a.season > b.season || (a.season === b.season && a.episode > b.episode);

export function checkOffDecision(entry: LibraryItem | null, played: Played, seasonEpisodes: Record<number, number>): Decision {
  if (played.type === 'movie') return entry?.isWatched ? { kind: 'none' } : { kind: 'auto' };
  const at = { season: played.season, episode: played.episode };
  const progress = entry ? entry.progress : { season: 1, episode: 0 };
  if (!after(at, progress)) return { kind: 'none' };
  const next = nextAfter(progress.season, progress.episode, seasonEpisodes);
  if (next.season === at.season && next.episode === at.episode) return { kind: 'auto' };
  return { kind: 'ask', upTo: at };
}

export type UndoStep =
  | { kind: 'remove' }
  | { kind: 'progress'; season: number; episode: number }
  | { kind: 'unwatch' }
  | { kind: 'status'; status: Status };

/** How to put a title back as it was before a check-off. Progress first: setting it makes the title Watching. */
export function undoPlan(before: LibraryItem | null): UndoStep[] {
  if (!before) return [{ kind: 'remove' }];
  const steps: UndoStep[] =
    before.mediaType === 'movie' ? [{ kind: 'unwatch' }] : [{ kind: 'progress', season: before.progress.season, episode: before.progress.episode }];
  if (before.status !== 'watching') steps.push({ kind: 'status', status: before.status });
  return steps;
}

export const CHECK_OFF_AT = 0.9;

/** Time to check off: past 90 %, not done yet, and the library entry is known (not still loading or failed). */
export function shouldCheckOff(s: { done: boolean; entryKnown: boolean; time: number; duration: number }): boolean {
  return !s.done && s.entryKnown && s.duration > 0 && s.time >= CHECK_OFF_AT * s.duration;
}
