import { FRAME_SCRIPT, WRAPPER_HTML } from './bridge.generated';

// A fresh token per player: the wrapper page and the frames only listen to
// messages that carry it.
export function makeToken(): string {
  return Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join('');
}

/** The script injected at document start in every frame (frame.js, with this player's token). */
export function shimFor(token: string, _platform?: string): string {
  return FRAME_SCRIPT.replace('__ZP_TOKEN__', token);
}

export function wrapperFor(token: string, initialUrl: string, autoplay: boolean): string {
  return WRAPPER_HTML.replace('__ZP_TOKEN__', token)
    .replace("'__INITIAL_URL__'", JSON.stringify(initialUrl))
    .replace("'__AUTOPLAY__'", autoplay ? "'yes'" : "'no'");
}

/** JavaScript to run in the wrapper page (react-native-webview's injectJavaScript). */
export const js = {
  command: (command: unknown) => `window.__zpCommand && window.__zpCommand(${JSON.stringify(command)}); true;`,
  load: (url: string, autoplay: boolean) =>
    `${autoplay ? 'window.__zpAutoplay && window.__zpAutoplay();' : ''}window.__zpLoad && window.__zpLoad(${JSON.stringify(url)}); true;`,
  autoplay: () => 'window.__zpAutoplay && window.__zpAutoplay(); true;',
};

/** Where the wrapper page claims to be; frames see it as their parent's origin. */
export const WRAPPER_BASE_URL = 'https://localhost/player/';

/** What the screens call on a player WebView. */
export interface WebViewRef {
  injectJavaScript(script: string): void;
}
