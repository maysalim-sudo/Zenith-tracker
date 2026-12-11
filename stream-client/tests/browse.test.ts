import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browseLabel, browsePath, needsAdult, PRESETS, presetsFor, readFilter, tagsFor, withType } from '../src/lib/browse.ts';

test('a quick pick keeps its own name', () => {
  assert.equal(browseLabel(PRESETS.find((p) => p.id === 'kdrama')!.filter), 'K-dramas');
});

test('any other filter gets a readable name', () => {
  assert.equal(browseLabel({ type: 'tv', country: 'KR', genre: 35, sort: 'top' }), 'Top rated Korean comedy series');
  assert.equal(browseLabel({ type: 'movie', country: null, genre: null, sort: 'new' }), 'New movies');
});

test('the path carries only the filters that are set', () => {
  assert.equal(browsePath({ type: 'tv', country: 'KR', genre: 18, sort: 'popular' }, 2), '/catalog/browse?type=tv&sort=popular&page=2&country=KR&genre=18');
  assert.equal(browsePath({ type: 'movie', country: null, genre: null, sort: 'top' }, 1), '/catalog/browse?type=movie&sort=top&page=1');
});

test('switching type drops a genre the other type lacks', () => {
  assert.equal(withType({ type: 'movie', country: 'KR', genre: 10749, sort: 'popular' }, 'tv').genre, null);
  assert.equal(withType({ type: 'tv', country: 'JP', genre: 16, sort: 'popular' }, 'movie').genre, 16);
});

test('saved filters are cleaned up', () => {
  assert.equal(readFilter(null), null);
  assert.equal(readFilter({ type: 'person' }), null);
  assert.deepEqual(readFilter({ type: 'tv', country: 'korea', genre: 999, sort: 'x' }), { type: 'tv', country: null, genre: null, sort: 'popular' });
});

test('a tag goes in the path and the name, adult only when asked', () => {
  const ecchi = PRESETS.find((p) => p.id === 'ecchi')!.filter;
  assert.equal(browsePath(ecchi, 1), '/catalog/browse?type=tv&sort=popular&page=1&country=JP&genre=16&tag=ecchi');
  assert.equal(browsePath(ecchi, 1, true), '/catalog/browse?type=tv&sort=popular&page=1&country=JP&genre=16&tag=ecchi&adult=1');
  assert.equal(browseLabel({ ...ecchi, sort: 'top' }), 'Top rated Japanese animation ecchi series');
});

test('adult picks and tags stay hidden until adult titles are on', () => {
  assert.ok(!presetsFor(false).some((p) => p.id === 'hentai'));
  assert.ok(presetsFor(false).some((p) => p.id === 'ecchi'));
  assert.ok(presetsFor(true).some((p) => p.id === 'hentai'));
  assert.deepEqual(tagsFor(false).map((t) => t.key), ['ecchi']);
  assert.equal(needsAdult({ type: 'tv', country: null, genre: null, sort: 'popular', tag: 'hentai' }), true);
});

test('a saved tag is kept, an unknown one dropped', () => {
  assert.equal(readFilter({ type: 'tv', sort: 'popular', tag: 'ecchi' })?.tag, 'ecchi');
  assert.equal(readFilter({ type: 'tv', sort: 'popular', tag: 'gore' })?.tag, undefined);
});
