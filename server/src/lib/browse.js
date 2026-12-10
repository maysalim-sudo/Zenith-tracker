// Browse: any country, genre, type and order → TMDB /discover parameters.
// Pure, so tests pin exactly what TMDB is asked.

const TOP_MIN_VOTES = { tv: 150, movie: 300 }; // keeps obscure 10/10s out of Top rated
const NEW_MIN_VOTES = 3; // keeps empty placeholder entries out of Newest

/**
 * @param {{type:'tv'|'movie', country?:string, genre?:number, sort:'popular'|'top'|'new', page:number}} f
 * @param {Date} now
 */
function browseParams(f, now = new Date()) {
  const p = { include_adult: false, page: f.page };
  if (f.sort === 'top') {
    p.sort_by = 'vote_average.desc';
    p['vote_count.gte'] = TOP_MIN_VOTES[f.type];
  } else if (f.sort === 'new') {
    const field = f.type === 'tv' ? 'first_air_date' : 'primary_release_date';
    p.sort_by = `${field}.desc`;
    p[`${field}.lte`] = now.toISOString().slice(0, 10);
    p['vote_count.gte'] = NEW_MIN_VOTES;
  } else {
    p.sort_by = 'popularity.desc';
  }
  if (f.country) p.with_origin_country = f.country;
  if (f.genre) p.with_genres = String(f.genre);
  return p;
}

module.exports = { browseParams };
