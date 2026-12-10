// Browse: any country, genre, type and order → TMDB /discover parameters.
// Pure, so tests pin exactly what TMDB is asked.

// Vote floors, tried on real lists: they keep old daily shows out of Popular K-dramas and
// obscure 10/10s out of Top rated, while small countries still fill several pages.
const POPULAR_MIN_VOTES = 20;
const TOP_MIN_VOTES = { tv: 50, movie: 200 };
const NEW_MIN_VOTES = 3; // keeps empty placeholder entries out of Newest

/**
 * @param {{type:'tv'|'movie', country?:string, genre?:number, sort:'popular'|'top'|'new', page:number}} f
 * @param {Date} now
 */
function browseParams(f, now = new Date()) {
  const p = { include_adult: false, page: f.page };
  const dateField = f.type === 'tv' ? 'first_air_date' : 'primary_release_date';
  const today = now.toISOString().slice(0, 10);
  if (f.sort === 'top') {
    p.sort_by = 'vote_average.desc';
    p['vote_count.gte'] = TOP_MIN_VOTES[f.type];
  } else if (f.sort === 'new') {
    p.sort_by = `${dateField}.desc`;
    p['vote_count.gte'] = NEW_MIN_VOTES;
  } else {
    p.sort_by = 'popularity.desc';
    p['vote_count.gte'] = POPULAR_MIN_VOTES;
  }
  // Nothing that hasn't come out yet: it can't be watched.
  p[`${dateField}.lte`] = today;
  if (f.country) p.with_origin_country = f.country;
  if (f.genre) p.with_genres = String(f.genre);
  return p;
}

module.exports = { browseParams };
