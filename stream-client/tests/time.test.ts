import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatTimestamp } from '../src/lib/time.ts';

test('minutes and seconds under an hour, hours after', () => {
  assert.equal(formatTimestamp(0), '0:00');
  assert.equal(formatTimestamp(65.9), '1:05');
  assert.equal(formatTimestamp(3600 + 62), '1:01:02');
});

test('nonsense reads as zero', () => {
  assert.equal(formatTimestamp(NaN), '0:00');
  assert.equal(formatTimestamp(-5), '0:00');
});
