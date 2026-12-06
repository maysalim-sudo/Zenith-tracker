import { getSettings, setSettings, useSettings, type Settings } from '@/store/settings';

// The player's settings are a slice of the app's settings store.

export type PlayerSettings = Settings['player'];

export function getPlayerSettings(): PlayerSettings {
  return getSettings().player;
}

export function setPlayerSettings(patch: Partial<PlayerSettings>) {
  setSettings({ player: patch });
}

export function usePlayerSettings(): PlayerSettings {
  return useSettings().player;
}
