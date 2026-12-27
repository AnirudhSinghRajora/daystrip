import { addDays, type LocalDate } from '../domain/day.ts';
import type { Repeat, Routine, Weekday } from '../domain/routine.ts';
import type { Database, SqlValue } from './database.ts';
import { fromSteps, knownColor, knownIcon, minutesOrNull, toSteps } from './values.ts';

const WEEK: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];

/** Weekdays are kept as one number, with a bit for each day and Sunday first. */
const toBits = (days: readonly Weekday[]) =>
  days.reduce<number>((bits, day) => bits | (1 << day), 0);
const fromBits = (bits: number) => WEEK.filter((day) => bits & (1 << day));

const toRepeat = (row: Record<string, unknown>): Repeat =>
  row.every === null ? { weekdays: fromBits(Number(row.weekdays)) } : { every: Number(row.every) };

const toRoutine = (row: Record<string, unknown>): Routine => ({
  id: String(row.id),
  title: String(row.title),
  icon: knownIcon(row.icon),
  color: knownColor(row.color),
  start: Number(row.start),
  duration: Number(row.duration),
  remind: minutesOrNull(row.remind),
  note: String(row.note),
  steps: toSteps(row.steps),
  repeat: toRepeat(row),
  from: String(row.first_date),
  until: row.last_date === null ? null : String(row.last_date),
});

/** Routines that can fall on or after a date. */
export const routinesFrom = (db: Database, date: LocalDate): Routine[] =>
  db
    .all('SELECT * FROM routines WHERE last_date IS NULL OR last_date >= ? ORDER BY id', [date])
    .map(toRoutine);

export function findRoutine(db: Database, id: string, date: LocalDate): Routine | null {
  const [row] = db.all(
    'SELECT * FROM routines WHERE id = ? AND (last_date IS NULL OR last_date >= ?)',
    [id, date],
  );
  return row ? toRoutine(row) : null;
}

export function insertRoutine(db: Database, routine: Routine) {
  const { id, title, icon, color, start, duration, remind, note, steps, repeat, from, until } =
    routine;
  const every = 'every' in repeat ? repeat.every : null;
  const weekdays = 'weekdays' in repeat ? toBits(repeat.weekdays) : null;
  db.run(
    `INSERT INTO routines (id, title, icon, color, start, duration, remind, note, steps, every,
       weekdays, first_date, last_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      title,
      icon,
      color,
      start,
      duration,
      remind,
      note,
      fromSteps(steps),
      every,
      weekdays,
      from,
      until,
    ],
  );
}

/** From now on, that day has a task of its own or none, and the rule no longer makes one. */
export const leaveOut = (db: Database, { id, date }: { id: string; date: LocalDate }) =>
  db.run('INSERT OR IGNORE INTO routine_exceptions (routine_id, date) VALUES (?, ?)', [id, date]);

/** Days the rules leave out, as `routine id` + `date`. */
export const leftOut = (db: Database, from: LocalDate): ReadonlySet<string> =>
  new Set(
    db
      .all('SELECT routine_id, date FROM routine_exceptions WHERE date >= ?', [from])
      .map((row) => `${row.routine_id}@${row.date}`),
  );

/**
 * Ends a routine before a date, with `next` taking over from there if given. Changes to
 * single days after that are dropped, but finished tasks stay. Returns how to undo it.
 */
export function endRoutine(db: Database, id: string, date: LocalDate, next: Routine | null) {
  const copy = (sql: string, values: SqlValue[]) => ({ sql, rows: db.all(sql, values) });
  const routines = copy('SELECT * FROM routines WHERE id = ?', [id]);
  const exceptions = copy('SELECT * FROM routine_exceptions WHERE routine_id = ? AND date >= ?', [
    id,
    date,
  ]);
  const tasks = copy('SELECT * FROM tasks WHERE routine_id = ? AND routine_date >= ?', [id, date]);

  db.run('DELETE FROM routine_exceptions WHERE routine_id = ? AND date >= ?', [id, date]);
  db.run('DELETE FROM tasks WHERE routine_id = ? AND routine_date >= ? AND done = 0', [id, date]);
  db.run('DELETE FROM routines WHERE id = ? AND first_date >= ?', [id, date]);
  // One that ended before this must not run longer again.
  db.run(
    'UPDATE routines SET last_date = ? WHERE id = ? AND (last_date IS NULL OR last_date >= ?)',
    [addDays(date, -1), id, date],
  );
  if (next) {
    insertRoutine(db, next);
    // Finished tasks now belong to the new rule, which must not make them a second time.
    db.run('UPDATE tasks SET routine_id = ? WHERE routine_id = ? AND routine_date >= ?', [
      next.id,
      id,
      date,
    ]);
    db.run(
      `INSERT OR IGNORE INTO routine_exceptions (routine_id, date)
       SELECT routine_id, routine_date FROM tasks WHERE routine_id = ?`,
      [next.id],
    );
  }

  return () => {
    if (next) {
      db.run('DELETE FROM routine_exceptions WHERE routine_id = ?', [next.id]);
      db.run('DELETE FROM tasks WHERE routine_id = ?', [next.id]);
      db.run('DELETE FROM routines WHERE id = ?', [next.id]);
    }
    putBack(db, 'routines', routines.rows);
    putBack(db, 'routine_exceptions', exceptions.rows);
    putBack(db, 'tasks', tasks.rows);
  };
}

function putBack(db: Database, table: string, rows: Array<Record<string, unknown>>) {
  for (const row of rows) {
    const columns = Object.keys(row);
    db.run(
      `INSERT OR REPLACE INTO ${table} (${columns.join(', ')})
       VALUES (${columns.map(() => '?').join(', ')})`,
      Object.values(row) as SqlValue[],
    );
  }
}
