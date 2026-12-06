import { useLibraryActions } from '@/data/library';
import { itemKey } from '@/lib/format';
import type { LibraryItem } from '@/lib/types';
import { hidePending, unhidePending } from '@/store/pendingRemoval';
import { showSnack } from '@/store/snack';

/**
 * Remove from My List with an undo bar instead of "Are you sure?": the title
 * disappears at once and is deleted when the bar runs out, even if you've
 * moved to another screen by then.
 */
export function useRemoveWithUndo() {
  const { remove } = useLibraryActions();
  return (item: LibraryItem) => {
    const key = itemKey(item.mediaType, item.tmdbId);
    hidePending(key);
    showSnack({
      message: `Removed ${item.showName}`,
      undo: () => unhidePending(key),
      // mutateAsync, not mutate: mutate's own callbacks are dropped once the screen is gone.
      onCommit: () => void remove.mutateAsync(item).catch(() => {}).finally(() => unhidePending(key)),
    });
  };
}
