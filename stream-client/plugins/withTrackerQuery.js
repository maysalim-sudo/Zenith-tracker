const { withAndroidManifest } = require('expo/config-plugins');

/** Declares the zenith:// scheme so Profile can tell whether Zenith Tracker is installed (Android 11+). */
module.exports = function withTrackerQuery(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.queries = manifest.queries || [{}];
    const q = manifest.queries[0];
    q.intent = q.intent || [];
    if (!q.intent.some((i) => i.data?.some((d) => d.$['android:scheme'] === 'zenith'))) {
      q.intent.push({ action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }], data: [{ $: { 'android:scheme': 'zenith' } }] });
    }
    return cfg;
  });
};
