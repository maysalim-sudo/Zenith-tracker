import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSnackQueue } from '../src/store/snackQueue.ts';

function setup() {
  const timers: { fn: () => void; at: number; id: number }[] = [];
  let now = 0;
  let nextId = 1;
  const q = createSnackQueue({
    setTimer: (fn, ms) => {
      const id = nextId++;
      timers.push({ fn, at: now + ms, id });
      return id;
    },
    clearTimer: (id) => {
      const i = timers.findIndex((t) => t.id === id);
      if (i >= 0) timers.splice(i, 1);
    },
  });
  const advance = (ms: number) => {
    now += ms;
    for (const t of timers.filter((t) => t.at <= now)) {
      timers.splice(timers.indexOf(t), 1);
      t.fn();
    }
  };
  return { q, advance };
}

test('undo calls undo and not commit', () => {
  const { q, advance } = setup();
  const calls: string[] = [];
  q.push({ message: 'Removed', undo: () => calls.push('undo'), onCommit: () => calls.push('commit') });
  q.undo();
  advance(5000);
  assert.deepEqual(calls, ['undo']);
  assert.equal(q.current(), null);
});

test('timeout commits once', () => {
  const { q, advance } = setup();
  let commits = 0;
  q.push({ message: 'Removed', undo: () => {}, onCommit: () => commits++ });
  advance(3999);
  assert.equal(commits, 0);
  advance(1);
  advance(10000);
  assert.equal(commits, 1);
  assert.equal(q.current(), null);
});

test('a new snack commits the previous one at once', () => {
  const { q } = setup();
  const calls: string[] = [];
  q.push({ message: 'A', undo: () => calls.push('undoA'), onCommit: () => calls.push('commitA') });
  q.push({ message: 'B', onCommit: () => calls.push('commitB') });
  assert.deepEqual(calls, ['commitA']);
  assert.equal(q.current()?.message, 'B');
});

test('undo after commit does nothing', () => {
  const { q, advance } = setup();
  const calls: string[] = [];
  q.push({ message: 'A', undo: () => calls.push('undo'), onCommit: () => calls.push('commit') });
  advance(4000);
  q.undo();
  assert.deepEqual(calls, ['commit']);
});

test('the caller going away does not stop the commit', () => {
  const { q, advance } = setup();
  let commits = 0;
  (() => q.push({ message: 'gone', undo: () => {}, onCommit: () => commits++ }))();
  advance(4000);
  assert.equal(commits, 1);
});

test('dismiss commits at once', () => {
  const { q } = setup();
  let commits = 0;
  q.push({ message: 'A', undo: () => {}, onCommit: () => commits++ });
  q.dismiss();
  assert.equal(commits, 1);
  assert.equal(q.current(), null);
});
