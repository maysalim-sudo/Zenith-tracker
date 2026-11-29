const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Signs release builds with the Play upload key instead of the debug keystore.
 * The key's path and passwords come from Gradle properties (keep them in
 * ~/.gradle/gradle.properties, never in the repo):
 *   ZENITH_UPLOAD_STORE_FILE, ZENITH_UPLOAD_KEY_ALIAS,
 *   ZENITH_UPLOAD_STORE_PASSWORD, ZENITH_UPLOAD_KEY_PASSWORD
 * Without them, release builds fall back to debug signing so local builds still work.
 */
const RELEASE_CONFIG = `
        release {
            if (project.hasProperty('ZENITH_UPLOAD_STORE_FILE')) {
                storeFile file(ZENITH_UPLOAD_STORE_FILE)
                storePassword ZENITH_UPLOAD_STORE_PASSWORD
                keyAlias ZENITH_UPLOAD_KEY_ALIAS
                keyPassword ZENITH_UPLOAD_KEY_PASSWORD
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    let gradle = config.modResults.contents;
    if (gradle.includes('ZENITH_UPLOAD_STORE_FILE')) return config;

    // Add a release signing config next to the debug one.
    gradle = gradle.replace(/(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/, `$1${RELEASE_CONFIG}`);
    // Point the release build type at it when the key is configured.
    gradle = gradle.replace(
      /(release\s*\{[^{}]*?)signingConfig signingConfigs\.debug/,
      "$1signingConfig project.hasProperty('ZENITH_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug"
    );
    config.modResults.contents = gradle;
    return config;
  });
};
