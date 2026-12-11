import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast } from '../src/ui/theme/contrast.ts';
import { pagePalette } from '../src/lib/posterPalette.ts';

const base = { page: '#07090A', surface2: '#151C1D', accent: '#4FD1C5', text: '#FAFAFA' };

for (const dominant of ['#FF0000', '#00FF00', '#0000FF', '#202020', '#F0F0F0', '#7A1F1F', '#F2C14E', null]) {
  test(`text and accent stay readable for ${dominant}`, () => {
    const p = pagePalette(dominant, base);
    assert.ok(contrast(p.text, p.page) >= 4.5, `text ${p.text} on ${p.page}`);
    assert.ok(contrast(p.accent, p.page) >= 4.5, `accent ${p.accent} on ${p.page}`);
    assert.ok(contrast(p.text, p.raised) >= 4.5, `text ${p.text} on raised ${p.raised}`);
  });
}

test('greyscale or no colour gives the theme itself', () => {
  for (const d of ['#202020', '#808080', null]) {
    assert.deepEqual(pagePalette(d, base), { page: base.page, raised: base.surface2, accent: base.accent, text: base.text, tinted: false });
  }
});

test('a coloured poster tints the page with its hue', () => {
  const p = pagePalette('#C0392B', base);
  assert.equal(p.tinted, true);
  assert.notEqual(p.page, base.page);
});
