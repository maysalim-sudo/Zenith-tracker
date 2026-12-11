// One snack (message bar) at a time. With an undo, the action it reports
// only becomes real when the bar runs out (onCommit), so Undo can take it
// back instead of asking "Are you sure?" first. Pure, so tests run it.

export interface SnackInput {
  message: string;
  undo?: () => void;
  onCommit?: () => void;
  /** How long it stays, in ms. Default 4000. */
  ms?: number;
  tone?: 'neutral' | 'error';
}

export interface Snack extends SnackInput {
  id: number;
  ms: number;
  shownAt: number;
}

interface Timers {
  setTimer: (fn: () => void, ms: number) => unknown;
  clearTimer: (handle: unknown) => void;
  now?: () => number;
}

export function createSnackQueue(timers: Timers) {
  let snack: Snack | null = null;
  let handle: unknown = null;
  let nextId = 1;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  function finish(commit: boolean) {
    if (!snack) return;
    const done = snack;
    snack = null;
    timers.clearTimer(handle);
    handle = null;
    if (commit) done.onCommit?.();
    emit();
  }

  return {
    push(input: SnackInput) {
      finish(true);
      const ms = input.ms ?? 4000;
      const id = nextId++;
      snack = { ...input, id, ms, shownAt: timers.now?.() ?? 0 };
      handle = timers.setTimer(() => {
        if (snack?.id === id) finish(true);
      }, ms);
      emit();
    },
    undo() {
      if (!snack) return;
      const s = snack;
      finish(false);
      s.undo?.();
    },
    /** Close it now; anything it was holding back happens now. */
    dismiss() {
      finish(true);
    },
    current: () => snack,
    subscribe(l: () => void) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
  };
}
