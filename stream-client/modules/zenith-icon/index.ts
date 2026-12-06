import { requireOptionalNativeModule } from 'expo';

// The launcher icon switch (Android). Missing elsewhere and in tests.
interface ZenithIconNative {
  current(): string;
  setLauncher(alias: string): boolean;
}

export const ZenithIcon = requireOptionalNativeModule<ZenithIconNative>('ZenithIcon');
