const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Signs release builds with Zenith Streaming's own key (see RELEASE.md). The
 * key's path and passwords come from Gradle properties, kept in
 * ~/.gradle/gradle.properties and never in the repo:
 *   ZENITH_STREAMING_UPLOAD_STORE_FILE, ZENITH_STREAMING_UPLOAD_KEY_ALIAS,
 *   ZENITH_STREAMING_UPLOAD_STORE_PASSWORD, ZENITH_STREAMING_UPLOAD_KEY_PASSWORD
 * Without them, release builds fall back to debug signing so local builds still work.
 */
const RELEASE_CONFIG = `
        release {
            if (project.hasProperty('ZENITH_STREAMING_UPLOAD_STORE_FILE')) {
                storeFile file(ZENITH_STREAMING_UPLOAD_STORE_FILE)
                storePassword ZENITH_STREAMING_UPLOAD_STORE_PASSWORD
                keyAlias ZENITH_STREAMING_UPLOAD_KEY_ALIAS
                keyPassword ZENITH_STREAMING_UPLOAD_KEY_PASSWORD
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (!gradle.includes('ZENITH_STREAMING_UPLOAD_STORE_FILE')) {
      gradle = gradle.replace(/signingConfigs\s*\{/, (m) => `${m}${RELEASE_CONFIG}`);
      gradle = gradle.replace(
        /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
        `$1signingConfig project.hasProperty('ZENITH_STREAMING_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`
      );
    }
    cfg.modResults.contents = gradle;
    return cfg;
  });
};
