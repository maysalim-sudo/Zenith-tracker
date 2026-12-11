// Catalog routes (TMDB only, no database), with TMDB stubbed out.
const test = require('node:test');
const assert = require('node:assert/strict');

let server;
let base;
const tmdb = require('../src/lib/tmdb');

// Every TMDB call this file makes goes through these stubs; each test sets what it needs.
const stub = { tv: {}, movie: {}, get: {} };

test.before(async () => {
  process.env.JWT_SECRET = 'test-secret';
  process.env.TMDB_API_KEY = 'unused';
  tmdb.tv = async (id) => stub.tv[id];
  tmdb.movie = async (id) => stub.movie[id];
  tmdb.get = async (path, params) => {
    const hit = stub.get[path];
    return typeof hit === 'function' ? hit(params) : hit ?? { page: 1, total_pages: 1, results: [] };
  };
  const app = require('../src/app');
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}/api`;
});

test.after(() => server?.close());

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

const show = (id, extra = {}) => ({
  id,
  name: `Show ${id}`,
  genres: [{ id: 18, name: 'Drama' }],
  origin_country: ['US'],
  seasons: [],
  ...extra,
});

test('title details carry the IMDb id', async () => {
  stub.tv[101] = show(101, { external_ids: { imdb_id: 'tt123' } });
  stub.movie[202] = { id: 202, title: 'Movie', imdb_id: 'tt456', genres: [] };
  stub.tv[103] = show(103);

  const tv = await call('GET', '/catalog/tv/101');
  assert.equal(tv.status, 200);
  assert.equal(tv.body.imdbId, 'tt123');

  const movie = await call('GET', '/catalog/movie/202');
  assert.equal(movie.body.imdbId, 'tt456');

  // No ids known: null, not undefined.
  const none = await call('GET', '/catalog/tv/103');
  assert.equal(none.body.imdbId, null);
});

test('an anime page recommends anime, topped up from similar and discover', async () => {
  const anime = (id) => ({ id, name: `Anime ${id}`, genre_ids: [16, 10759], origin_country: ['JP'] });
  const live = (id) => ({ id, name: `Live ${id}`, genre_ids: [18], origin_country: ['US'] });
  stub.tv[301] = show(301, {
    genres: [{ id: 16, name: 'Animation' }, { id: 10759, name: 'Action & Adventure' }],
    origin_country: ['JP'],
    recommendations: { results: [live(1), live(2), anime(11), live(3)] },
  });
  stub.get['/tv/301/similar'] = { results: [anime(12), live(4)] };
  let discoverParams;
  stub.get['/discover/tv'] = (params) => {
    discoverParams = params;
    return { results: Array.from({ length: 20 }, (_, i) => anime(20 + i)) };
  };

  const res = await call('GET', '/catalog/tv/301');
  const recs = res.body.recommendations;
  assert.equal(recs.length, 12);
  assert.deepEqual(recs.slice(0, 3).map((r) => r.tmdbId), [11, 12, 20]);
  assert.deepEqual(recs.filter((r) => !r.isAnime).map((r) => r.tmdbId), [1, 2]);
  assert.equal(discoverParams.with_origin_country, 'JP');
  assert.match(String(discoverParams.with_genres), /16/);
});

test('a live-action page keeps at most 2 anime and skips the extra lookups when it has enough', async () => {
  const anime = (id) => ({ id, name: `Anime ${id}`, genre_ids: [16], origin_country: ['JP'] });
  const live = (id) => ({ id, name: `Live ${id}`, genre_ids: [18], origin_country: ['US'] });
  stub.tv[302] = show(302, {
    recommendations: { results: [anime(1), anime(2), anime(3), ...Array.from({ length: 12 }, (_, i) => live(10 + i))] },
  });
  let lookups = 0;
  stub.get['/tv/302/similar'] = () => {
    lookups++;
    return { results: [] };
  };
  const res = await call('GET', '/catalog/tv/302');
  assert.equal(res.body.recommendations.filter((r) => r.isAnime).length, 2);
  assert.equal(res.body.recommendations.length, 12);
  assert.equal(lookups, 0);
});

test('for-you: no seeds means empty, so the app can show Trending instead', async () => {
  const res = await call('POST', '/catalog/for-you', { seeds: [], exclude: [] });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { empty: true, page: 1, totalPages: 0, results: [] });
});

test('for-you: picks come slimmed, with their reason, 20 a page', async () => {
  const recs = Array.from({ length: 25 }, (_, i) => ({
    id: 700 + i,
    name: `Pick ${i}`,
    media_type: 'tv',
    genre_ids: [18],
    vote_count: 100,
    popularity: 100 - i,
  }));
  stub.get['/tv/5/recommendations'] = { results: recs };
  const body = { seeds: [{ tmdbId: 5, mediaType: 'tv', weight: 2, name: 'Dark' }], exclude: [{ tmdbId: 700, mediaType: 'tv' }] };

  const p1 = await call('POST', '/catalog/for-you?page=1', body);
  assert.equal(p1.status, 200);
  assert.equal(p1.body.results.length, 20);
  assert.equal(p1.body.totalPages, 2);
  assert.equal(p1.body.results[0].tmdbId, 701);
  assert.equal(p1.body.results[0].title, 'Pick 1');
  assert.deepEqual(p1.body.results[0].reason, { tmdbId: 5, mediaType: 'tv', name: 'Dark' });

  const p2 = await call('POST', '/catalog/for-you?page=2', body);
  assert.equal(p2.body.results.length, 4);
});

test('for-you: oversized bodies are refused', async () => {
  const seeds = Array.from({ length: 201 }, (_, i) => ({ tmdbId: i + 1, mediaType: 'tv', weight: 1, name: 'x' }));
  const res = await call('POST', '/catalog/for-you', { seeds, exclude: [] });
  assert.equal(res.status, 400);
});

test('browse asks TMDB discover with the filters and returns slim items', async () => {
  let seen;
  stub.get['/discover/tv'] = (params) => {
    seen = params;
    return { page: 1, total_pages: 3, results: [{ id: 7, name: 'Crash Landing on You', genre_ids: [18], origin_country: ['KR'] }] };
  };
  const res = await call('GET', '/catalog/browse?type=tv&country=KR&genre=18&sort=popular');
  assert.equal(res.status, 200);
  assert.equal(seen.with_origin_country, 'KR');
  assert.equal(res.body.results[0].title, 'Crash Landing on You');
  assert.equal(res.body.results[0].mediaType, 'tv');
  assert.equal(res.body.totalPages, 3);
});

test('browse refuses a bad country or type', async () => {
  assert.equal((await call('GET', '/catalog/browse?type=tv&country=korea')).status, 400);
  assert.equal((await call('GET', '/catalog/browse?type=person')).status, 400);
});

test('browse passes the tag and adult=1 on, and adult defaults to off', async () => {
  let seen;
  stub.get['/discover/tv'] = (params) => {
    seen = params;
    return { page: 1, total_pages: 1, results: [] };
  };
  await call('GET', '/catalog/browse?type=tv&tag=hentai&adult=1');
  assert.equal(seen.with_keywords, '198385');
  assert.equal(seen.include_adult, true);
  await call('GET', '/catalog/browse?type=tv&tag=ecchi');
  assert.equal(seen.include_adult, false);
  assert.equal((await call('GET', '/catalog/browse?type=tv&tag=gore')).status, 400);
  assert.equal((await call('GET', '/catalog/browse?type=tv&adult=yes')).status, 400);
});

test('search shows adult titles only with adult=1', async () => {
  let seen;
  stub.get['/search/multi'] = (params) => {
    seen = params;
    return { page: 1, total_pages: 1, results: [] };
  };
  await call('GET', '/catalog/search?q=dxd');
  assert.equal(seen.include_adult, false);
  await call('GET', '/catalog/search?q=dxd&adult=1');
  assert.equal(seen.include_adult, true);
});
