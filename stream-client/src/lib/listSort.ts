import type { LibraryItem } from './types';

export type ListSortBy = 'recent' | 'title' | 'added';

const time = (s: string | null | undefined) => (s ? Date.parse(s) || 0 : 0);
const collator = typeof Intl !== 'undefined' ? new Intl.Collator(undefined, { sensitivity: 'base', numeric: true }) : null;

/** My List in the chosen order. Stable; returns a new array. */
export function sortList(items: LibraryItem[], by: ListSortBy): LibraryItem[] {
  const copy = [...items];
  if (by === 'title') return copy.sort((x, y) => (collator ? collator.compare(x.showName, y.showName) : x.showName.localeCompare(y.showName)));
  if (by === 'added') return copy.sort((x, y) => time(y.createdAt) - time(x.createdAt));
  return copy.sort((x, y) => time(y.lastWatchedAt) - time(x.lastWatchedAt));
}
