import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextCountdown } from '../src/player/autoplay.ts';

test('counts down whole seconds from 8', () => {
  assert.equal(nextCountdown(1000, 1000), 8);
  assert.equal(nextCountdown(1000, 1500), 8);
  assert.equal(nextCountdown(1000, 2000), 7);
  assert.equal(nextCountdown(1000, 8999), 1);
});

test('reaches 0 at the end, then null', () => {
  assert.equal(nextCountdown(1000, 9000), 0);
  assert.equal(nextCountdown(1000, 9500), null);
});

test('a custom length works', () => {
  assert.equal(nextCountdown(0, 0, 5000), 5);
});
