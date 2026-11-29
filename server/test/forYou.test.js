const test = require('node:test');
const assert = require('node:assert/strict');
const { scorePicks, topGenres } = require('../src/lib/forYou');

const seed = (tmdbId, weight, name, mediaType = 'tv') => ({ tmdbId, mediaType, weight, name });
const item = (id, extra = {}) => ({ id, name: `T${id}`, media_type: 'tv', genre_ids: [], vote_count: 500, popularity: 10, ...extra });
const key = (s) => `${s.mediaType}:${s.tmdbId}`;

test('scores add up across seeds, boosted by shared top genres, reason is the heaviest seed', () => {
  const dark = seed(1, 3, 'Dark');
  const lost = seed(2, 1, 'Lost');
  const x = item(100, { genre_ids: [18, 9648] });
  const recs = new Map([
    [key(dark), [x]],
    [key(lost), [x]],
  ]);
  const [pick] = scorePicks([dark, lost], recs, new Set(), [18, 9648, 10765]);
  assert.equal(pick.item.id, 100);
  assert.equal(pick.score, 4 * 1.5);
  assert.deepEqual(pick.reason, { tmdbId: 1, mediaType: 'tv', name: 'Dark' });
});

test('excluded titles and titles under 50 votes never appear', () => {
  const s = seed(1, 1, 'A');
  const recs = new Map([[key(s), [item(100), item(101, { vote_count: 49 }), item(102)]]]);
  const picks = scorePicks([s], recs, new Set(['tv:102']), []);
  assert.deepEqual(picks.map((p) => p.item.id), [100]);
});

test('only the 20 heaviest seeds count', () => {
  const seeds = Array.from({ length: 21 }, (_, i) => seed(i + 1, i === 20 ? 0.5 : 2, `S${i + 1}`));
  const recs = new Map(seeds.map((s) => [key(s), [item(500 + s.tmdbId)]]));
  const picks = scorePicks(seeds, recs, new Set(), []);
  assert.equal(picks.length, 20);
  assert.ok(!picks.some((p) => p.item.id === 521));
});

test('ties go to the more popular title', () => {
  const s = seed(1, 1, 'A');
  const recs = new Map([[key(s), [item(100, { popularity: 5 }), item(101, { popularity: 50 })]]]);
  assert.deepEqual(scorePicks([s], recs, new Set(), []).map((p) => p.item.id), [101, 100]);
});

test('the seeds themselves are never picked', () => {
  const a = seed(1, 2, 'A');
  const b = seed(2, 1, 'B');
  const recs = new Map([[key(a), [item(2)]], [key(b), [item(1), item(3)]]]);
  assert.deepEqual(scorePicks([a, b], recs, new Set(), []).map((p) => p.item.id), [3]);
});

test('top genres weigh each occurrence by the recommending seed', () => {
  const a = seed(1, 3, 'A');
  const b = seed(2, 1, 'B');
  const recs = new Map([
    [key(a), [item(10, { genre_ids: [18] })]],
    [key(b), [item(11, { genre_ids: [35] }), item(12, { genre_ids: [35] })]],
  ]);
  assert.deepEqual(topGenres([a, b], recs), [18, 35]);
});
