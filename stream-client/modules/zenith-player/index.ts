import { requireOptionalNativeModule } from 'expo';

// Brightness and media volume for the player's swipes (Android). Missing on
// iOS and in tests: device.ts then does nothing.

interface ZenithPlayerNative {
  getBrightness(): number;
  setBrightness(value: number): void;
  resetBrightness(): void;
  getVolume(): number;
  setVolume(value: number): number;
}

export const ZenithPlayer = requireOptionalNativeModule<ZenithPlayerNative>('ZenithPlayer');
