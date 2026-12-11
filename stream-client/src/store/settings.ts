import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, mergeSettings, patchSettings, type Settings, type SettingsPatch } from './settingsModel';

export * from './settingsModel';

// The app's settings, kept on the phone. Saved values arrive a moment after
// start; until then the defaults apply.

const KEY = 'zenith-streaming:settings';
const OLD_PLAYER_KEY = 'zenith-streaming:player-settings';

let current: Settings = structuredClone(DEFAULT_SETTINGS);
let loaded = false;
const listeners = new Set<() => void>();
const loadedListeners = new Set<() => void>();

AsyncStorage.multiGet([KEY, OLD_PLAYER_KEY])
  .then(([[, saved], [, oldPlayer]]) => {
    if (saved) current = mergeSettings(saved);
    else if (oldPlayer) {
      // Before this store, the player's Gestures switch lived on its own.
      const old = mergeSettings({ player: safeParse(oldPlayer) });
      current = patchSettings(current, { player: { gestures: old.player.gestures } });
    }
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
    listeners.forEach((l) => l());
    loadedListeners.forEach((l) => l());
  });

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function getSettings(): Settings {
  return current;
}

export function setSettings(patch: SettingsPatch) {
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
