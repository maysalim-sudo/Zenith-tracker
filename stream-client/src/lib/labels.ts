import type { HomeRowId } from '@/store/settingsModel';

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
