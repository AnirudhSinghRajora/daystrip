import { openDatabaseSync } from 'expo-sqlite';
import { migrate } from './migrations';
import { createTaskStore, type TaskStore } from './taskStore';

export { type Backup, readBackup, writeBackup } from './backup';
export { recentIcons, rememberIcon } from './recentIcons';
export { loadSettings, saveSettings } from './settings';
export type { TaskStore } from './taskStore';
export { applyWidgetActions, type WidgetAction } from './widgetActions';

/**
 * Opens the tasks saved on this phone. Reads and writes are a few rows at a time,
 * so they run at once and the app opens without a loading screen.
 */
export function openTaskStore(): TaskStore {
  const sqlite = openDatabaseSync('daystrip.db');
  // Writes go to a separate file first, which is quicker and survives a crash.
  sqlite.execSync('PRAGMA journal_mode = WAL');
  const db = {
    exec: (sql: string) => sqlite.execSync(sql),
    run: (sql: string, values: readonly (string | number | null)[]) => {
      sqlite.runSync(sql, [...values]);
    },
    all: (sql: string, values: readonly (string | number | null)[]) =>
      sqlite.getAllSync<Record<string, unknown>>(sql, [...values]),
  };
  migrate(db);
  return createTaskStore(db);
}
