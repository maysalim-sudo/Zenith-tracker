import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

// The player's own settings, kept on the phone (the settings panel's More tab).

export interface PlayerSettings {
  /** Double-tap to skip and the brightness/volume swipes. */
  gestures: boolean;
}

const KEY = 'zenith-streaming:player-settings';
const DEFAULTS: PlayerSettings = { gestures: true };
let current: PlayerSettings = { ...DEFAULTS };
const listeners = new Set<() => void>();

// Saved settings arrive a moment after start; until then the defaults apply.
AsyncStorage.getItem(KEY)
  .then((saved) => {
    if (!saved) return;
    current = { ...DEFAULTS, ...JSON.parse(saved) };
    listeners.forEach((l) => l());
  })
  .catch(() => {});

export function getPlayerSettings(): PlayerSettings {
  return current;
}

export function setPlayerSettings(patch: Partial<PlayerSettings>) {
  current = { ...current, ...patch };
  AsyncStorage.setItem(KEY, JSON.stringify(current)).catch(() => {});
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function usePlayerSettings(): PlayerSettings {
  return useSyncExternalStore(subscribe, getPlayerSettings, getPlayerSettings);
}
