// The Browse list: filters → TMDB discover parameters (pure), and the route.
const test = require('node:test');
const assert = require('node:assert/strict');
const { browseParams } = require('../src/lib/browse');

const today = new Date('2026-12-10T12:00:00Z');

test('popular Korean drama series', () => {
  assert.deepEqual(browseParams({ type: 'tv', country: 'KR', genre: 18, sort: 'popular', page: 2 }, today), {
    sort_by: 'popularity.desc',
    include_adult: false,
    'vote_count.gte': 20,
    'first_air_date.lte': '2026-12-10',
    with_origin_country: 'KR',
    with_genres: '18',
    page: 2,
  });
});

test('no country or genre leaves them out', () => {
  const p = browseParams({ type: 'movie', sort: 'popular', page: 1 }, today);
  assert.equal('with_origin_country' in p, false);
  assert.equal('with_genres' in p, false);
});

test('top rated needs enough votes', () => {
  const tv = browseParams({ type: 'tv', sort: 'top', page: 1 }, today);
  assert.equal(tv.sort_by, 'vote_average.desc');
  assert.ok(tv['vote_count.gte'] >= 50);
  assert.equal(tv['first_air_date.lte'], '2026-12-10', 'nothing unreleased');
});

test('newest stops at today and skips empty placeholders, per type', () => {
  const tv = browseParams({ type: 'tv', sort: 'new', page: 1 }, today);
  assert.equal(tv.sort_by, 'first_air_date.desc');
  assert.equal(tv['first_air_date.lte'], '2026-12-10');
  assert.ok(tv['vote_count.gte'] >= 1);
  const movie = browseParams({ type: 'movie', sort: 'new', page: 1 }, today);
  assert.equal(movie.sort_by, 'primary_release_date.desc');
  assert.equal(movie['primary_release_date.lte'], '2026-12-10');
});

test('a tag asks for its TMDB keyword with lower vote floors', () => {
  const p = browseParams({ type: 'tv', country: 'JP', tag: 'ecchi', sort: 'popular', page: 1 }, today);
  assert.equal(p.with_keywords, '195669');
  assert.equal(p['vote_count.gte'], 3);
  assert.equal(browseParams({ type: 'tv', tag: 'ecchi', sort: 'top', page: 1 }, today)['vote_count.gte'], 10);
});

test('adult titles only when asked', () => {
  assert.equal(browseParams({ type: 'tv', sort: 'popular', page: 1 }, today).include_adult, false);
  assert.equal(browseParams({ type: 'tv', tag: 'hentai', adult: true, sort: 'popular', page: 1 }, today).include_adult, true);
});
