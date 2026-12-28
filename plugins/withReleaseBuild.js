const { withAppBuildGradle } = require('expo/config-plugins');

const MARK = '// Daystrip: signing';

const GRADLE = `
${MARK}
// Everyone can build the app, but only a build made with -PdaystripSigning=<file> gets the
// release key. Without it, builds keep Expo's debug key. See docs/PUBLISHING.md.
def daystripSigning = findProperty('daystripSigning')
android {
    // An encrypted list of libraries that only Google Play can read. F-Droid refuses it.
    dependenciesInfo {
        includeInApk false
        includeInBundle false
    }
    if (daystripSigning) {
        def signing = new Properties()
        file(daystripSigning).withInputStream { signing.load(it) }
        signingConfigs {
            daystrip {
                storeFile new File(file(daystripSigning).parentFile, signing['storeFile'])
                storePassword signing['password']
                keyAlias signing['keyAlias']
                keyPassword signing['password']
            }
        }
        // Development builds too, so they install over the released app and keep its tasks.
        buildTypes.configureEach { signingConfig signingConfigs.daystrip }
    }
}
`;

/** Signs builds with the release key when it is there, and leaves Google's extra data out. */
module.exports = (config) =>
  withAppBuildGradle(config, (mod) => {
    const [before] = mod.modResults.contents.split(`\n${MARK}`);
    mod.modResults.contents = `${before.trimEnd()}\n${GRADLE}`;
    return mod;
  });
