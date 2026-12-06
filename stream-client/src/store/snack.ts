import { useSyncExternalStore } from 'react';
import { createSnackQueue, type SnackInput } from './snackQueue';

export const snacks = createSnackQueue({
  setTimer: (fn, ms) => setTimeout(fn, ms),
  clearTimer: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
  now: () => Date.now(),
});

export function showSnack(input: SnackInput) {
  snacks.push(input);
}

export function useSnack() {
  return useSyncExternalStore(snacks.subscribe, snacks.current, snacks.current);
}
