import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitPlacement } from '../src/ui/kit/pressLayout.ts';

test('flex goes to the touch area, and the drawing grows with it', () => {
  const [outer, inner] = splitPlacement({ flex: 1, height: 56, backgroundColor: 'red' });
  assert.deepEqual(outer, { flex: 1 });
  assert.deepEqual(inner, { height: 56, backgroundColor: 'red', flexGrow: 1 });
});

test('absolute placement moves the whole button', () => {
  const [outer, inner] = splitPlacement({ position: 'absolute', left: 16, top: 40, width: 40 });
  assert.deepEqual(outer, { position: 'absolute', left: 16, top: 40 });
  assert.deepEqual(inner, { width: 40 });
});

test('plain looks stay on the drawing', () => {
  assert.deepEqual(splitPlacement({ borderRadius: 12 }), [{}, { borderRadius: 12 }]);
  assert.deepEqual(splitPlacement(undefined), [{}, {}]);
});
