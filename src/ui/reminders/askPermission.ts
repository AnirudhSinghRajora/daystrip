/** Only Android has reminders so far. Its version is in `askPermission.android.ts`. */
export async function askPermission(): Promise<boolean> {
  return false;
}
