import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { WRAPPER_HTML } from '../src/player/bridge.generated.ts';

// Runs the wrapper page's real script against a fake window, with this player's token.
function page() {
  const script = WRAPPER_HTML.slice(WRAPPER_HTML.indexOf('<script>') + 8, WRAPPER_HTML.lastIndexOf('</script>')).replace('__ZP_TOKEN__', 'T');
  const toApp: { c: string; p: unknown }[] = [];
  let onMessage: (e: unknown) => void = () => {};
  const frame = (name: string) => ({ name, frames: [] as unknown[], got: [] as Record<string, unknown>[], postMessage(m: Record<string, unknown>) { this.got.push(m); } });
  const child = frame('child');
  const window: Record<string, unknown> = {
    frames: [child],
    ReactNativeWebView: { postMessage: (s: string) => toApp.push(JSON.parse(s)) },
    addEventListener: (type: string, fn: (e: unknown) => void) => type === 'message' && (onMessage = fn),
  };
  const document = { getElementById: () => ({ addEventListener() {}, src: '' }) };
  vm.runInNewContext(script, { window, document, Date, JSON, Number, String, Array, Object, Math, URL });
  const send = (source: unknown, m: Record<string, unknown>) => onMessage({ data: { zp: 'T', ...m }, source });
  return { window: window as Record<string, (x?: unknown) => void>, toApp, send, frame, child };
}

const playing = (playing: boolean) => ({ event: 'state', playing, buffering: false, time: 10, duration: 3000, buffered: 20, rate: 1, volume: 1, muted: false, tracks: [], track: -1 });

test('"can\'t play" is ignored once a frame is streaming', () => {
  const p = page();
  const a = p.frame('a');
  p.send(a, { t: 'state', p: playing(true) });
  p.send(p.frame('ad'), { t: 'problem' });
  assert.equal(p.toApp.filter((m) => m.c === 'problem').length, 0);
});

test('"can\'t play" before any stream still reaches the app', () => {
  const p = page();
  p.send(p.frame('embed'), { t: 'problem' });
  assert.equal(p.toApp.filter((m) => m.c === 'problem').length, 1);
});

test('clean mode is sent again when the server swaps its player frame', () => {
  const p = page();
  const a = p.frame('a');
  p.send(a, { t: 'state', p: playing(false) });
  p.window.__zpCommand({ action: 'clean', on: true });
  const b = p.frame('b');
  p.send(b, { t: 'state', p: playing(false) });
  assert.ok(b.got.some((m) => m.t === 'command' && (m.p as { action: string }).action === 'clean'));
});

test('autoplay is told to stop in every frame once the video plays', () => {
  const p = page();
  p.window.__zpAutoplay();
  p.send(p.frame('a'), { t: 'state', p: playing(true) });
  assert.ok(p.child.got.some((m) => m.t === 'autoplay-stop'));
});
