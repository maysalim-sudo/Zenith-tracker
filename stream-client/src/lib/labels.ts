import { browseLabel } from '@/lib/browse';
import type { HomeRowId, HomeRowKey, PinnedRow } from '@/store/settingsModel';

export const HOME_ROW_LABELS: Record<HomeRowId, string> = {
  continue: 'Continue watching',
  picks: 'Picked for you',
  trending: 'Trending',
  airing: 'New episodes today',
  popularTv: 'Popular series',
  popularMovies: 'Popular movies',
  anime: 'Anime',
  myList: 'My List',
};

/** Any Home row's name: built-in rows by label, pinned rows by their filter. */
export function rowLabel(id: HomeRowKey, pinned: PinnedRow[]): string {
  if (!id.startsWith('pin:')) return HOME_ROW_LABELS[id as HomeRowId];
  const pin = pinned.find((p) => `pin:${p.id}` === id);
  return pin ? browseLabel(pin.filter) : 'Pinned row';
}

export const SUBTITLE_LANGUAGES: { code: string | null; label: string }[] = [
  { code: null, label: 'Off' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' },
  { code: 'de', label: 'German' },
  { code: 'it', label: 'Italian' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'nl', label: 'Dutch' },
  { code: 'ar', label: 'Arabic' },
  { code: 'tr', label: 'Turkish' },
  { code: 'ja', label: 'Japanese' },
];
