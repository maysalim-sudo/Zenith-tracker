const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Android 11+ only lets an app see apps it declares. This declares the
 * zenithstreaming:// scheme so the Watch button can tell whether Zenith
 * Streaming is installed.
 */
module.exports = function withStreamingQuery(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    const intent = {
      action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
      data: [{ $: { 'android:scheme': 'zenithstreaming' } }],
    };
    manifest.queries = manifest.queries || [{}];
    const q = manifest.queries[0];
    q.intent = q.intent || [];
    const has = q.intent.some((i) => i.data?.some((d) => d.$['android:scheme'] === 'zenithstreaming'));
    if (!has) q.intent.push(intent);
    return cfg;
  });
};
