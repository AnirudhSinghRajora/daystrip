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
  // A routine is a rule, not a row for every day. Each one repeats every so many days or on
  // chosen weekdays, one bit each with Sunday lowest. An exception is a day the rule leaves
  // out, because that day's task was deleted or saved as a task of its own.
  `CREATE TABLE routines (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    start INTEGER NOT NULL,
    duration INTEGER NOT NULL,
    remind INTEGER CHECK (remind >= 0),
    every INTEGER CHECK (every > 0),
    weekdays INTEGER CHECK (weekdays BETWEEN 1 AND 127),
    first_date TEXT NOT NULL,
    last_date TEXT,
    CHECK ((every IS NULL) <> (weekdays IS NULL))
  ) STRICT;
  CREATE TABLE routine_exceptions (
    routine_id TEXT NOT NULL,
    date TEXT NOT NULL,
    PRIMARY KEY (routine_id, date)
  ) STRICT;
  ALTER TABLE tasks ADD COLUMN routine_id TEXT;
  ALTER TABLE tasks ADD COLUMN routine_date TEXT;
  CREATE INDEX tasks_by_routine ON tasks (routine_id);`,
  // Tasks with no day or time yet. `added` is milliseconds since 1970, only for their order.
  `CREATE TABLE inbox (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    duration INTEGER NOT NULL,
    remind INTEGER CHECK (remind >= 0),
    added INTEGER NOT NULL
  ) STRICT;`,
  // Steps are a JSON list of { title, done }.
  ['tasks', 'routines', 'inbox']
    .map(
      (table) => `ALTER TABLE ${table} ADD COLUMN note TEXT NOT NULL DEFAULT '';
  ALTER TABLE ${table} ADD COLUMN steps TEXT NOT NULL DEFAULT '[]';`,
    )
    .join('\n'),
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
