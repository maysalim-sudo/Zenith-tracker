const test = require('node:test');
const assert = require('node:assert/strict');
const { matchKind } = require('../src/lib/recommend');

const A = (n) => ({ tmdbId: 1000 + n, isAnime: true, title: `A${n}` });
const L = (n) => ({ tmdbId: 2000 + n, isAnime: false, title: `L${n}` });
const ids = (list) => list.map((i) => i.title);

test('an anime gets anime first, topped up from similar and discover, with at most 2 others', () => {
  const recs = [L(1), A(1), L(2), L(3), A(2)];
  const similar = [A(3), A(1)];
  const discover = Array.from({ length: 17 }, (_, i) => A(i + 4));
  const out = matchKind(true, [recs, similar, discover], 999);

  assert.equal(out.length, 12);
  assert.deepEqual(ids(out.slice(0, 4)), ['A1', 'A2', 'A3', 'A4']);
  assert.deepEqual(ids(out.filter((i) => !i.isAnime)), ['L1', 'L2']);
});

test('never the title itself, never duplicates', () => {
  const self = A(0);
  const out = matchKind(true, [[self, A(1), A(1)], [A(1), A(2), self]], self.tmdbId);
  assert.deepEqual(ids(out), ['A1', 'A2']);
});

test('a live-action show keeps at most 2 anime', () => {
  const recs = [A(1), L(1), A(2), A(3), L(2), A(4), A(5)];
  const out = matchKind(false, [recs], 999);
  assert.deepEqual(ids(out), ['L1', 'L2', 'A1', 'A2']);
});

test('fewer than 12 in all lists: returns what exists', () => {
  const out = matchKind(true, [[A(1), L(1)], []], 999);
  assert.deepEqual(ids(out), ['A1', 'L1']);
});
