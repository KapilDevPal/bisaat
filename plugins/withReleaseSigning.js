/**
 * Signs Gradle release builds (./gradlew bundleRelease / assembleRelease) with the upload key
 * described in credentials.json (the same file EAS uses with credentialsSource "local").
 *
 * The passwords are read from credentials.json when Gradle runs, so nothing secret is written
 * into the generated android/ folder. Without credentials.json, release builds fall back to the
 * debug key (fine for testing, rejected by Google Play).
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// chausar-release-signing';

const SIGNING_CONFIG = `
        release { ${MARKER}
            def credsFile = rootProject.file('../credentials.json')
            if (credsFile.exists()) {
                def ks = new groovy.json.JsonSlurper().parse(credsFile).android.keystore
                storeFile rootProject.file('../' + ks.keystorePath)
                storePassword ks.keystorePassword
                keyAlias ks.keyAlias
                keyPassword ks.keyPassword
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) return cfg;

    // 1. Add a "release" signing config next to the template's "debug" one.
    gradle = gradle.replace(/signingConfigs\s*\{/, (m) => `${m}${SIGNING_CONFIG}`);

    // 2. Point the release build type at it (the template signs release with the debug key).
    gradle = gradle.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/, (_m, head) => {
      return `${head}signingConfig rootProject.file('../credentials.json').exists() ? signingConfigs.release : signingConfigs.debug`;
    });

    if (!gradle.includes(MARKER)) throw new Error('withReleaseSigning: could not find signingConfigs in app/build.gradle');
    cfg.modResults.contents = gradle;
    return cfg;
  });
};
