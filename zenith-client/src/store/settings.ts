import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, mergeSettings, patchSettings, type Settings } from './settingsModel';

export * from './settingsModel';

// The app's settings, kept on the phone. Saved values arrive a moment after
// start; until then the defaults apply.

// Its own key: the older `zenith-prefs` store (Up Next sort and kind) is left as it is.
const KEY = 'zenith-tracker:settings';

let current: Settings = { ...DEFAULT_SETTINGS };
let loaded = false;
const listeners = new Set<() => void>();
const loadedListeners = new Set<() => void>();

AsyncStorage.getItem(KEY)
  .then((saved) => {
    if (saved) current = mergeSettings(saved);
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
    listeners.forEach((l) => l());
    loadedListeners.forEach((l) => l());
  });

export function getSettings(): Settings {
  return current;
}

export function setSettings(patch: Partial<Settings>) {
  current = patchSettings(current, patch);
  AsyncStorage.setItem(KEY, JSON.stringify(current)).catch(() => {});
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, getSettings);
}

const subscribeLoaded = (l: () => void) => {
  loadedListeners.add(l);
  return () => void loadedListeners.delete(l);
};

/** True once saved settings have been read (so the first frame uses the right theme). */
export function useSettingsLoaded(): boolean {
  return useSyncExternalStore(subscribeLoaded, () => loaded, () => loaded);
}
