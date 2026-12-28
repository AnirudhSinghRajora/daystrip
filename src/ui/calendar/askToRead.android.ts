import { PermissionsAndroid } from 'react-native';

/** True if the person said yes, now or earlier. */
export async function askToRead(): Promise<boolean> {
  const answer = await PermissionsAndroid.request('android.permission.READ_CALENDAR');
  return answer === PermissionsAndroid.RESULTS.GRANTED;
}
