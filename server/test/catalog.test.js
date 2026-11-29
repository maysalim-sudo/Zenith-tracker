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
