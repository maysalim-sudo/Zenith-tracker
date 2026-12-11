// Browse: the filters behind the Browse grid and pinned Home rows.
// Pure (no React), so tests run it. TMDB's genre and country ids are fixed.

export type BrowseType = 'tv' | 'movie';
export type BrowseSort = 'popular' | 'top' | 'new';
export type BrowseTag = 'ecchi' | 'hentai';
export interface BrowseFilter {
  type: BrowseType;
  country: string | null; // where it's made, ISO 3166 code
  genre: number | null; // TMDB genre id for that type
  sort: BrowseSort;
  tag?: BrowseTag | null; // a TMDB keyword the server knows; missing means none
}

/** Tags Browse offers. Adult ones show only with Settings › Adult titles on. */
export const TAGS: { key: BrowseTag; label: string; adult: boolean }[] = [
  { key: 'ecchi', label: 'Ecchi', adult: false },
  { key: 'hentai', label: 'Hentai', adult: true },
];

/** True when the filter only makes sense with adult titles shown. */
export const needsAdult = (f: BrowseFilter) => TAGS.some((t) => t.adult && t.key === f.tag);

export const DEFAULT_FILTER: BrowseFilter = { type: 'tv', country: null, genre: null, sort: 'popular' };

export const COUNTRIES: { code: string; label: string; adj: string }[] = [
  { code: 'KR', label: 'South Korea', adj: 'Korean' },
  { code: 'JP', label: 'Japan', adj: 'Japanese' },
  { code: 'CN', label: 'China', adj: 'Chinese' },
  { code: 'TW', label: 'Taiwan', adj: 'Taiwanese' },
  { code: 'TH', label: 'Thailand', adj: 'Thai' },
  { code: 'PH', label: 'Philippines', adj: 'Filipino' },
  { code: 'IN', label: 'India', adj: 'Indian' },
  { code: 'TR', label: 'Turkey', adj: 'Turkish' },
  { code: 'EG', label: 'Egypt', adj: 'Egyptian' },
  { code: 'MA', label: 'Morocco', adj: 'Moroccan' },
  { code: 'US', label: 'United States', adj: 'American' },
  { code: 'GB', label: 'United Kingdom', adj: 'British' },
  { code: 'FR', label: 'France', adj: 'French' },
  { code: 'ES', label: 'Spain', adj: 'Spanish' },
  { code: 'IT', label: 'Italy', adj: 'Italian' },
  { code: 'DE', label: 'Germany', adj: 'German' },
  { code: 'MX', label: 'Mexico', adj: 'Mexican' },
  { code: 'BR', label: 'Brazil', adj: 'Brazilian' },
  { code: 'CO', label: 'Colombia', adj: 'Colombian' },
  { code: 'NG', label: 'Nigeria', adj: 'Nigerian' },
];

export const GENRES: Record<BrowseType, { id: number; label: string }[]> = {
  tv: [
    { id: 18, label: 'Drama' },
    { id: 35, label: 'Comedy' },
    { id: 16, label: 'Animation' },
    { id: 10759, label: 'Action & Adventure' },
    { id: 80, label: 'Crime' },
    { id: 9648, label: 'Mystery' },
    { id: 10765, label: 'Sci-Fi & Fantasy' },
    { id: 10751, label: 'Family' },
    { id: 10762, label: 'Kids' },
    { id: 10764, label: 'Reality' },
    { id: 99, label: 'Documentary' },
    { id: 10766, label: 'Soap' },
    { id: 10768, label: 'War & Politics' },
  ],
  movie: [
    { id: 28, label: 'Action' },
    { id: 12, label: 'Adventure' },
    { id: 16, label: 'Animation' },
    { id: 35, label: 'Comedy' },
    { id: 80, label: 'Crime' },
    { id: 18, label: 'Drama' },
    { id: 10751, label: 'Family' },
    { id: 14, label: 'Fantasy' },
    { id: 27, label: 'Horror' },
    { id: 9648, label: 'Mystery' },
    { id: 10749, label: 'Romance' },
    { id: 878, label: 'Science Fiction' },
    { id: 53, label: 'Thriller' },
    { id: 99, label: 'Documentary' },
    { id: 36, label: 'History' },
    { id: 10752, label: 'War' },
  ],
};

export const SORTS: { key: BrowseSort; label: string }[] = [
  { key: 'popular', label: 'Popular' },
  { key: 'top', label: 'Top rated' },
  { key: 'new', label: 'Newest' },
];

export const PRESETS: { id: string; label: string; filter: BrowseFilter }[] = [
  { id: 'kdrama', label: 'K-dramas', filter: { type: 'tv', country: 'KR', genre: 18, sort: 'popular' } },
  { id: 'anime', label: 'Anime', filter: { type: 'tv', country: 'JP', genre: 16, sort: 'popular' } },
  { id: 'anime-films', label: 'Anime films', filter: { type: 'movie', country: 'JP', genre: 16, sort: 'popular' } },
  { id: 'cdrama', label: 'C-dramas', filter: { type: 'tv', country: 'CN', genre: 18, sort: 'popular' } },
  { id: 'thai', label: 'Thai series', filter: { type: 'tv', country: 'TH', genre: null, sort: 'popular' } },
  { id: 'turkish', label: 'Turkish series', filter: { type: 'tv', country: 'TR', genre: null, sort: 'popular' } },
  { id: 'bollywood', label: 'Bollywood', filter: { type: 'movie', country: 'IN', genre: null, sort: 'popular' } },
  { id: 'spanish', label: 'Spanish series', filter: { type: 'tv', country: 'ES', genre: null, sort: 'popular' } },
  { id: 'ecchi', label: 'Ecchi', filter: { type: 'tv', country: 'JP', genre: 16, sort: 'popular', tag: 'ecchi' } },
  { id: 'hentai', label: 'Hentai', filter: { type: 'tv', country: null, genre: null, sort: 'popular', tag: 'hentai' } },
];

/** The quick picks and tags someone sees: adult ones only with adult titles on. */
export const presetsFor = (adult: boolean) => PRESETS.filter((p) => adult || !needsAdult(p.filter));
export const tagsFor = (adult: boolean) => TAGS.filter((t) => adult || !t.adult);

export const sameFilter = (a: BrowseFilter, b: BrowseFilter) =>
  a.type === b.type && a.country === b.country && a.genre === b.genre && a.sort === b.sort && (a.tag ?? null) === (b.tag ?? null);

/** Switching between series and movies keeps the genre only when the other type has it. */
export function withType(f: BrowseFilter, type: BrowseType): BrowseFilter {
  const keep = f.genre !== null && GENRES[type].some((g) => g.id === f.genre);
  return { ...f, type, genre: keep ? f.genre : null };
}

/** A row name: a quick pick's own name, else "Top rated Korean drama series". */
export function browseLabel(f: BrowseFilter): string {
  const preset = PRESETS.find((p) => sameFilter(p.filter, f));
  if (preset) return preset.label;
  const country = COUNTRIES.find((c) => c.code === f.country)?.adj;
  const genre = GENRES[f.type].find((g) => g.id === f.genre)?.label.toLowerCase();
  const tag = TAGS.find((t) => t.key === f.tag)?.label.toLowerCase();
  const sort = f.sort === 'top' ? 'Top rated' : f.sort === 'new' ? 'New' : 'Popular';
  return [sort, country, genre, tag, f.type === 'tv' ? 'series' : 'movies'].filter(Boolean).join(' ');
}

export function browsePath(f: BrowseFilter, page: number, adult = false): string {
  const q = [`type=${f.type}`, `sort=${f.sort}`, `page=${page}`];
  if (f.country) q.push(`country=${f.country}`);
  if (f.genre) q.push(`genre=${f.genre}`);
  if (f.tag) q.push(`tag=${f.tag}`);
  if (adult) q.push('adult=1');
  return `/catalog/browse?${q.join('&')}`;
}

/** A saved filter (maybe from an older version or hand-edited) → a valid filter, or null. */
export function readFilter(v: unknown): BrowseFilter | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (o.type !== 'tv' && o.type !== 'movie') return null;
  const type = o.type;
  const country = typeof o.country === 'string' && /^[A-Z]{2}$/.test(o.country) ? o.country : null;
  const genre = typeof o.genre === 'number' && GENRES[type].some((g) => g.id === o.genre) ? o.genre : null;
  const sort = o.sort === 'top' || o.sort === 'new' ? o.sort : 'popular';
  const tag = TAGS.find((t) => t.key === o.tag)?.key;
  return tag ? { type, country, genre, sort, tag } : { type, country, genre, sort };
}
