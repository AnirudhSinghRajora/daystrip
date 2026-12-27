const { AndroidConfig, withAndroidStyles } = require('expo/config-plugins');

/**
 * Dark status bar icons in light mode from the very first frame. Without this they
 * are white, and so invisible, until the app has loaded far enough to set them.
 */
module.exports = (config) =>
  withAndroidStyles(config, (mod) => {
    mod.modResults = AndroidConfig.Styles.assignStylesValue(mod.modResults, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: 'android:windowLightStatusBar',
      value: '?attr/isLightTheme',
    });
    return mod;
  });
