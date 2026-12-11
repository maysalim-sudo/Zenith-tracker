import { useSyncExternalStore } from 'react';

// Titles removed from My List whose undo bar is still showing: hidden
// everywhere at once, deleted for real only when the bar runs out.
let pending = new Set<string>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function hidePending(key: string) {
  pending = new Set(pending).add(key);
  emit();
}

export function unhidePending(key: string) {
  pending = new Set(pending);
  pending.delete(key);
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function usePendingRemovals(): Set<string> {
  return useSyncExternalStore(subscribe, () => pending, () => pending);
}
