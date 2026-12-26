import type { LocalDate } from '../domain/day.ts';
import { TASK_COLORS, TASK_ICONS, type Task } from '../domain/task.ts';
import { type Database, inTransaction } from './database.ts';

/** The only way the rest of the app reaches saved tasks. */
export interface TaskStore {
  tasksOn(date: LocalDate): readonly Task[];
  /** Every day with tasks, from this date on. */
  daysFrom(date: LocalDate): ReadonlyMap<LocalDate, readonly Task[]>;
  /** Adds each task to the day, or updates it if it is already saved. */
  save(date: LocalDate, tasks: readonly Task[]): void;
  remove(tasks: readonly Task[]): void;
}

/** A value this version doesn't know becomes the first choice, so the task still shows. */
function known<T extends string>(options: readonly [T, ...T[]], value: unknown): T {
  return options.find((option) => option === value) ?? options[0];
}

const toTask = (row: Record<string, unknown>): Task => ({
  id: String(row.id),
  title: String(row.title),
  icon: known(TASK_ICONS, row.icon),
  color: known(TASK_COLORS, row.color),
  start: Number(row.start),
  duration: Number(row.duration),
  done: row.done === 1,
  remind: row.remind === null ? null : Number(row.remind),
});

export function createTaskStore(db: Database): TaskStore {
  return {
    tasksOn: (date) =>
      db.all('SELECT * FROM tasks WHERE date = ? ORDER BY start, id', [date]).map(toTask),
    daysFrom: (from) => {
      const days = new Map<LocalDate, Task[]>();
      for (const row of db.all('SELECT * FROM tasks WHERE date >= ? ORDER BY date, start, id', [
        from,
      ])) {
        const date = String(row.date);
        const day = days.get(date);
        if (day) day.push(toTask(row));
        else days.set(date, [toTask(row)]);
      }
      return days;
    },
    save: (date, tasks) =>
      inTransaction(db, () => {
        for (const { id, title, icon, color, start, duration, done, remind } of tasks) {
          db.run(
            `INSERT INTO tasks (id, date, title, icon, color, start, duration, done, remind)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT (id) DO UPDATE SET
               date = excluded.date, title = excluded.title, icon = excluded.icon,
               color = excluded.color, start = excluded.start,
               duration = excluded.duration, done = excluded.done,
               remind = excluded.remind`,
            [id, date, title, icon, color, start, duration, done ? 1 : 0, remind],
          );
        }
      }),
    remove: (tasks) =>
      inTransaction(db, () => {
        for (const { id } of tasks) db.run('DELETE FROM tasks WHERE id = ?', [id]);
      }),
  };
}
