import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { FRAME_SCRIPT, WRAPPER_HTML } from '../src/player/bridge.generated.ts';

test('the frame script carries a token slot and is valid JavaScript', () => {
  assert.ok(FRAME_SCRIPT.includes('__ZP_TOKEN__'));
  assert.doesNotThrow(() => new vm.Script(FRAME_SCRIPT));
});

test('the wrapper page runs the same checks as the app', () => {
  const script = WRAPPER_HTML.slice(WRAPPER_HTML.indexOf('<script>') + 8, WRAPPER_HTML.lastIndexOf('</script>'));
  // Run just the protocol part, as the page does.
  const protocol = script.slice(script.indexOf('var exports = {};'), script.indexOf('var playerFrame'));
  const ctx: { exports?: Record<string, (x: unknown) => unknown> } = {};
  vm.runInNewContext(protocol + '; this.exports = exports;', ctx);
  assert.equal(ctx.exports!.checkCommand({ action: 'nope' }), null);
  // Objects from the sandbox have its own prototypes: compare their JSON.
  assert.equal(JSON.stringify(ctx.exports!.checkCommand({ action: 'seek', time: 5 })), '{"action":"seek","time":5}');
});
