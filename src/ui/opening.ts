import * as SplashScreen from 'expo-splash-screen';

/** In case the day never reports that it is in place. A late flicker beats a stuck logo. */
const LONGEST_WAIT_MS = 3000;

/** Keeps the logo up until `showApp`, so nobody sees the first screen being arranged. */
export function holdOpening() {
  SplashScreen.preventAutoHideAsync().catch(() => {});
  setTimeout(showApp, LONGEST_WAIT_MS);
}

/** Lets the logo fade away. Does nothing if it already has. */
export function showApp() {
  SplashScreen.hide();
}
