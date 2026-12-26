import { PermissionsAndroid, Platform } from 'react-native';

/** Asks to send notifications. False if Android no longer shows the question. */
export async function askPermission(): Promise<boolean> {
  // Before Android 13, only the phone's settings can change this.
  if (Number(Platform.Version) < 33) return false;
  const answer = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
  );
  return answer !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;
}
