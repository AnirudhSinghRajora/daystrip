import Storage from 'expo-sqlite/kv-store';
import type { TaskIcon } from '../domain/icons';
import { readRecent, withRecent, writeRecent } from '../domain/recentIcons';

const KEY = 'recentIcons';

/** Icons chosen by hand on this phone, newest first. Like settings, they aren't in backups. */
export function recentIcons(): TaskIcon[] {
  try {
    return readRecent(Storage.getItemSync(KEY));
  } catch (error) {
    console.error(error);
    return [];
  }
}

export function rememberIcon(icon: TaskIcon) {
  try {
    Storage.setItemSync(KEY, writeRecent(withRecent(recentIcons(), icon)));
  } catch (error) {
    // Only a shortcut, so the choice itself still counts.
    console.error(error);
  }
}
