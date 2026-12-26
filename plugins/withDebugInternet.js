const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const PERMISSION = '<uses-permission android:name="android.permission.INTERNET"/>';

/**
 * app.json blocks internet access. Development builds still need it to load
 * code from the developer's computer, so this adds it back for them alone.
 */
module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (mod) => {
      for (const variant of ['debug', 'debugOptimized']) {
        const path = join(
          mod.modRequest.platformProjectRoot,
          `app/src/${variant}/AndroidManifest.xml`,
        );
        const manifest = readFileSync(path, 'utf8');
        if (manifest.includes(PERMISSION)) continue;
        const updated = manifest.replace(/(<manifest[^>]*>)/, `$1\n    ${PERMISSION}`);
        if (updated === manifest) throw new Error(`Could not add internet access to ${path}`);
        writeFileSync(path, updated);
      }
      return mod;
    },
  ]);
