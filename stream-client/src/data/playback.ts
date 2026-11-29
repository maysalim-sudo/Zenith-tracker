import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { api } from '@/lib/api';
import { checkOffDecision, undoPlan, type Played } from '@/lib/checkOff';
import { episodeCode } from '@/lib/format';
import type { LibraryItem, MediaType } from '@/lib/types';
import { toast } from '@/store/toast';
import { useLibraryActions } from './library';

/** Saves where you are; the server ignores under 30 s and forgets finished ones (90 %). */
export function useSavePosition() {
  const qc = useQueryClient();
  return useCallback(
    async (p: { tmdbId: number; mediaType: MediaType; season?: number; episode?: number; seconds: number; duration: number }) => {
      if (!(p.duration > 0)) return;
      const res = await api<{ position: unknown; finished?: boolean }>('/positions', {
        method: 'PUT',
        body: { ...p, seconds: Math.min(p.seconds, p.duration) },
      }).catch(() => null);
      if (res) qc.invalidateQueries({ queryKey: ['positions'] });
    },
    [qc]
  );
}

/**
 * Checks an episode or movie off at 90 %: on its own for the very next
 * episode, after a "yes" for a jump ahead, never backwards. Untracked titles
 * are added first. Undo puts the library back as it was.
 */
export function useCheckOff() {
  const { add, progress, update, remove } = useLibraryActions();
  return useCallback(
    async (
      entry: LibraryItem | null,
      tmdbId: number,
      played: Played,
      seasonEpisodes: Record<number, number>,
      confirm: (upTo: { season: number; episode: number }) => Promise<boolean>
    ) => {
      const decision = checkOffDecision(entry, played, seasonEpisodes);
      if (decision.kind === 'none') return;
      if (decision.kind === 'ask' && !(await confirm(decision.upTo))) return; // nothing is sent
      const mediaType: MediaType = played.type;
      const before = entry;
      const item = entry ?? (await add.mutateAsync({ tmdbId, mediaType, status: 'watching' }));
      const after =
        played.type === 'tv'
          ? await progress.mutateAsync({ item, action: { type: 'set', season: played.season, episode: played.episode } })
          : await progress.mutateAsync({ item, action: { type: 'watch' } });
      const label = played.type === 'tv' ? episodeCode(played.season, played.episode) : 'Movie';
      toast.success(`${label} checked off in Zenith`, {
        label: 'Undo',
        onPress: async () => {
          for (const step of undoPlan(before)) {
            if (step.kind === 'remove') await remove.mutateAsync(after);
            else if (step.kind === 'progress') await progress.mutateAsync({ item: after, action: { type: 'set', season: step.season, episode: step.episode } });
            else if (step.kind === 'unwatch') await progress.mutateAsync({ item: after, action: { type: 'unwatch' } });
            else await update.mutateAsync({ item: after, patch: { status: step.status } });
          }
        },
      });
    },
    [add, progress, update, remove]
  );
}
