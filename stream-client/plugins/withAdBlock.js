// Puts Zenith Streaming's ad and tracker blocklist (src/player/blocklist.json)
// in the Android app's assets, where the patched WebView reads it
// (patches/react-native-webview+*.patch, LwfAdBlock.java).
const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');
const { domains } = require('../src/player/blocklist.json');

module.exports = function withAdBlock(config) {
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'assets');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'zenith-blocked-domains.txt'), domains.join('\n') + '\n');
      return cfg;
    },
  ]);
};
