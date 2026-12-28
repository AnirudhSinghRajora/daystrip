import Storage from 'expo-sqlite/kv-store';
import { DEFAULTS, readSettings, type Settings, writeSettings } from '../domain/settings';

const KEY = 'settings';

/** Kept in a file of their own, so nothing that goes wrong here can touch a task. */
export function loadSettings(): Settings {
  try {
    return readSettings(Storage.getItemSync(KEY));
  } catch (error) {
    console.error(error);
    return DEFAULTS;
  }
}

export function saveSettings(settings: Settings) {
  try {
    Storage.setItemSync(KEY, writeSettings(settings));
  } catch (error) {
    // The change still counts until the app closes.
    console.error(error);
  }
}
