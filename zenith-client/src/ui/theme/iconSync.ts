import { AppState, Platform } from 'react-native';
import { ZenithIcon } from '../../../modules/zenith-icon';
import { getSettings } from '@/store/settings';
import { aliasFor } from './iconAlias';

/**
 * The home-screen icon follows the theme. The new look shows at once; the
 * icon switches only when the app leaves the screen, because changing the
 * launcher entry the app was opened through can close it.
 */
export function startIconSync() {
  // The web has no launcher icon.
  if (Platform.OS === 'web') return;
  AppState.addEventListener('change', (state) => {
    if (state !== 'background') return;
    try {
      ZenithIcon?.setLauncher(aliasFor(getSettings().theme));
    } catch {
      // A launcher that refuses the switch keeps the old icon; the app's look is unaffected.
    }
  });
}
