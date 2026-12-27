import type { LocalDate } from '../domain/day.ts';
import type { Task } from '../domain/task.ts';
import type { Database } from './database.ts';
import { leaveOut } from './routines.ts';
import { fromSteps, knownColor, knownIcon, minutesOrNull, toSteps } from './values.ts';

export const toTask = (row: Record<string, unknown>): Task => ({
  id: String(row.id),
  title: String(row.title),
  icon: knownIcon(row.icon),
  color: knownColor(row.color),
  start: Number(row.start),
  duration: Number(row.duration),
  done: row.done === 1,
  remind: minutesOrNull(row.remind),
  note: String(row.note),
  steps: toSteps(row.steps),
  routine:
    row.routine_id === null ? null : { id: String(row.routine_id), date: String(row.routine_date) },
});

/** Adds a task to the day, or updates it if it is already saved. */
export function saveTask(db: Database, date: LocalDate, task: Task) {
  const { id, title, icon, color, start, duration, done, remind, note, steps, routine } = task;
  if (routine) leaveOut(db, routine);
  db.run(
    `INSERT INTO tasks (id, date, title, icon, color, start, duration, done, remind,
       note, steps, routine_id, routine_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       date = excluded.date, title = excluded.title, icon = excluded.icon,
       color = excluded.color, start = excluded.start,
       duration = excluded.duration, done = excluded.done,
       remind = excluded.remind, note = excluded.note, steps = excluded.steps,
       routine_id = excluded.routine_id,
       routine_date = excluded.routine_date`,
    [
      id,
      date,
      title,
      icon,
      color,
      start,
      duration,
      done ? 1 : 0,
      remind,
      note,
      fromSteps(steps),
      routine?.id ?? null,
      routine?.date ?? null,
    ],
  );
}
