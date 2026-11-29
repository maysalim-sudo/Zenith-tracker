// The streaming servers Zenith Streaming can play from, in the order it tries
// them. If one can't play a title (it says so, or doesn't start in time), the
// player moves to the next.

export interface Server {
  name: string;
  /** How the server identifies a title. */
  idType: 'tmdb' | 'imdb';
  embed: (type: 'movie' | 'tv', id: string | number, season: number, episode: number) => string;
}

const pathStyle = (base: string) => (type: 'movie' | 'tv', id: string | number, season: number, episode: number) =>
  type === 'movie' ? `${base}/movie/${id}` : `${base}/tv/${id}/${season}/${episode}`;

export const SERVERS: Server[] = [
  { name: 'vidsrc.me', idType: 'tmdb', embed: pathStyle('https://vidsrc.me/embed') },
  { name: 'vidcore', idType: 'tmdb', embed: pathStyle('https://vidcore.org/embed') },
  {
    name: '2embed',
    idType: 'tmdb',
    // TV takes season and episode as "&s=…&e=…" straight after the id.
    embed: (type, id, season, episode) =>
      type === 'movie' ? `https://www.2embed.cc/embed/${id}` : `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${episode}`,
  },
  { name: 'videasy', idType: 'tmdb', embed: pathStyle('https://player.videasy.to') },
  { name: 'vidlink', idType: 'tmdb', embed: pathStyle('https://vidlink.pro') },
];

/** The page to load for a title on a server (IMDb ids where the server wants them and we have one). */
export function embedUrl(server: Server, type: 'movie' | 'tv', tmdbId: number, season: number, episode: number, imdbId?: string | null): string {
  const id = server.idType === 'imdb' && imdbId ? imdbId : tmdbId;
  return server.embed(type, id, season, episode);
}
