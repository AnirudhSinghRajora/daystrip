/** Only Android can read the calendar so far. Its version is in `askToRead.android.ts`. */
export async function askToRead(): Promise<boolean> {
  return false;
}
