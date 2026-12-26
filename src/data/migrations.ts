import { type Database, inTransaction } from './database.ts';

/**
 * Every change to the stored format, oldest first. The database remembers how many
 * it has had. Once a version is released its step never changes: add a new one.
 */
export const migrations: readonly string[] = [
  // `date` is the user's own calendar day and `start` is minutes since its midnight.
  `CREATE TABLE tasks (
    id TEXT PRIMARY KEY NOT NULL,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    start INTEGER NOT NULL,
    duration INTEGER NOT NULL,
    done INTEGER NOT NULL CHECK (done IN (0, 1))
  ) STRICT;
  CREATE INDEX tasks_by_date ON tasks (date);`,
  // Minutes before the start for an early reminder, 0 for only at the start, NULL for none.
  'ALTER TABLE tasks ADD COLUMN remind INTEGER DEFAULT 0 CHECK (remind >= 0);',
];

/** Brings a new or older database up to date. Each step fully happens or not at all. */
export function migrate(db: Database, steps = migrations) {
  const version = Number(db.all('PRAGMA user_version', [])[0]?.user_version);
  if (version > steps.length) {
    throw new Error(`These tasks were saved by a newer version of the app (format ${version}).`);
  }
  steps.slice(version).forEach((sql, index) => {
    inTransaction(db, () => {
      db.exec(sql);
      db.exec(`PRAGMA user_version = ${version + index + 1}`);
    });
  });
}
