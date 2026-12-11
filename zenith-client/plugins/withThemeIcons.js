const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

// One launcher entry (activity-alias) per theme, each with its own icon, all
// opening MainActivity. The app turns on the one matching the chosen theme
// when it goes to the background (src/ui/theme/iconSync.ts), so the
// home-screen icon follows the theme without closing the app.

const THEMES = ['zenith', 'ink', 'moss', 'sakura', 'lamplight', 'slate'];
const alias = (name) => `.Launcher${name[0].toUpperCase()}${name.slice(1)}`;

function withIconResources(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const root = cfg.modRequest.projectRoot;
      const res = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main/res');
      const icons = path.join(root, 'assets/icons');
      const pages = JSON.parse(fs.readFileSync(path.join(icons, 'colors.json'), 'utf8'));
      for (const dir of ['drawable-nodpi', 'mipmap-anydpi-v26', 'mipmap-xxxhdpi', 'values']) fs.mkdirSync(path.join(res, dir), { recursive: true });
      const colors = [];
      for (const name of THEMES) {
        fs.copyFileSync(path.join(icons, `adaptive-${name}.png`), path.join(res, 'drawable-nodpi', `ic_theme_${name}_fg.png`));
        fs.copyFileSync(path.join(icons, `icon-${name}.png`), path.join(res, 'mipmap-xxxhdpi', `ic_theme_${name}.png`));
        fs.writeFileSync(
          path.join(res, 'mipmap-anydpi-v26', `ic_theme_${name}.xml`),
          `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@color/ic_theme_${name}_bg"/>\n  <foreground android:drawable="@drawable/ic_theme_${name}_fg"/>\n  <monochrome android:drawable="@drawable/ic_theme_${name}_fg"/>\n</adaptive-icon>\n`
        );
        colors.push(`  <color name="ic_theme_${name}_bg">${pages[name]}</color>`);
      }
      fs.writeFileSync(path.join(res, 'values', 'theme_icons.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${colors.join('\n')}\n</resources>\n`);
      return cfg;
    },
  ]);
}

function withAliases(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application[0];
    const main = app.activity.find((a) => a.$['android:name'] === '.MainActivity');
    // MainActivity keeps its deep-link filters but stops being a launcher entry itself.
    main['intent-filter'] = (main['intent-filter'] || []).filter(
      (f) => !(f.category || []).some((c) => c.$['android:name'] === 'android.intent.category.LAUNCHER')
    );
    app['activity-alias'] = (app['activity-alias'] || []).filter((a) => !THEMES.some((n) => a.$['android:name'] === alias(n)));
    for (const name of THEMES) {
      app['activity-alias'].push({
        $: {
          'android:name': alias(name),
          'android:targetActivity': '.MainActivity',
          'android:enabled': name === 'zenith' ? 'true' : 'false',
          'android:exported': 'true',
          'android:icon': `@mipmap/ic_theme_${name}`,
          'android:roundIcon': `@mipmap/ic_theme_${name}`,
        },
        'intent-filter': [
          {
            action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
            category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
          },
        ],
      });
    }
    return cfg;
  });
}

module.exports = function withThemeIcons(config) {
  return withAliases(withIconResources(config));
};
