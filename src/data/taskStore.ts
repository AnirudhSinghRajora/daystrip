import { addDays, type LocalDate } from '../domain/day.ts';
import type { InboxTask } from '../domain/inbox.ts';
import { occursOn, type Routine, taskFor } from '../domain/routine.ts';
import type { Task } from '../domain/task.ts';
import { type Database, inTransaction } from './database.ts';
import { dropFromInbox, inboxTasks, keepInInbox } from './inbox.ts';
import {
  endRoutine,
  findRoutine,
  insertRoutine,
  leaveOut,
  leftOut,
  routinesFrom,
} from './routines.ts';
import { knownColor, knownIcon, minutesOrNull } from './values.ts';

/** The only way the rest of the app reaches saved tasks. */
export interface TaskStore {
  /** The day's tasks, including those its routines make. */
  tasksOn(date: LocalDate): readonly Task[];
  /** Every day with tasks, from this date on. Routines never end, so they stop at `routinesTo`. */
  daysFrom(date: LocalDate, routinesTo: LocalDate): ReadonlyMap<LocalDate, readonly Task[]>;
  /**
   * Adds each task to the day, or updates it if it is already saved. One made by a
   * routine becomes a task of its own, so later changes to the routine leave it alone.
   */
  save(date: LocalDate, tasks: readonly Task[]): void;
  /** Removes tasks for good. The rest of a routine carries on. */
  remove(tasks: readonly Task[]): void;
  /** Null if it ended before this date. */
  routine(id: string, date: LocalDate): Routine | null;
  addRoutine(routine: Routine): void;
  /**
   * Ends a routine before a date, with `next` taking over from there if given. Changes
   * to single days after that are dropped, but finished tasks stay. Returns how to undo it.
   */
  endRoutine(id: string, date: LocalDate, next: Routine | null): () => void;
  /** Tasks with no time yet, newest first. */
  inbox(): readonly InboxTask[];
  /** Adds a task to the inbox, or updates it there. */
  keep(item: InboxTask): void;
  /** Removes a task from the inbox for good. */
  drop(id: string): void;
  /** Moves a task from the inbox onto a day. It keeps its id. */
  plan(date: LocalDate, task: Task): void;
  /** Moves a task off its day into the inbox. */
  unplan(item: InboxTask): void;
}

const toTask = (row: Record<string, unknown>): Task => ({
  id: String(row.id),
  title: String(row.title),
  icon: knownIcon(row.icon),
  color: knownColor(row.color),
  start: Number(row.start),
  duration: Number(row.duration),
  done: row.done === 1,
  remind: minutesOrNull(row.remind),
  routine:
    row.routine_id === null ? null : { id: String(row.routine_id), date: String(row.routine_date) },
});

const inOrder = (a: Task, b: Task) => a.start - b.start || (a.id < b.id ? -1 : 1);

export function createTaskStore(db: Database): TaskStore {
  /** Adds the tasks routines make, from one date to another. */
  function addRoutineTasks(days: Map<LocalDate, Task[]>, from: LocalDate, to: LocalDate) {
    const routines = routinesFrom(db, from);
    if (routines.length === 0) return;
    const skip = leftOut(db, from);
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const made = routines
        .filter((routine) => occursOn(routine, date))
        .map((routine) => taskFor(routine, date))
        .filter((task) => !skip.has(task.id));
      if (made.length > 0) days.set(date, [...(days.get(date) ?? []), ...made].sort(inOrder));
    }
  }

  function saveTask(date: LocalDate, task: Task) {
    const { id, title, icon, color, start, duration, done, remind, routine } = task;
    if (routine) leaveOut(db, routine);
    db.run(
      `INSERT INTO tasks (id, date, title, icon, color, start, duration, done, remind,
         routine_id, routine_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET
         date = excluded.date, title = excluded.title, icon = excluded.icon,
         color = excluded.color, start = excluded.start,
         duration = excluded.duration, done = excluded.done,
         remind = excluded.remind, routine_id = excluded.routine_id,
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
        routine?.id ?? null,
        routine?.date ?? null,
      ],
    );
  }

  return {
    tasksOn: (date) => {
      const rows = db.all('SELECT * FROM tasks WHERE date = ? ORDER BY start, id', [date]);
      const days = new Map([[date, rows.map(toTask)]]);
      addRoutineTasks(days, date, date);
      return days.get(date) ?? [];
    },
    daysFrom: (from, routinesTo) => {
      const days = new Map<LocalDate, Task[]>();
      for (const row of db.all('SELECT * FROM tasks WHERE date >= ? ORDER BY date, start, id', [
        from,
      ])) {
        const date = String(row.date);
        const day = days.get(date);
        if (day) day.push(toTask(row));
        else days.set(date, [toTask(row)]);
      }
      addRoutineTasks(days, from, routinesTo);
      return days;
    },
    save: (date, tasks) =>
      inTransaction(db, () => {
        for (const task of tasks) saveTask(date, task);
      }),
    remove: (tasks) =>
      inTransaction(db, () => {
        for (const { id, routine } of tasks) {
          if (routine) leaveOut(db, routine);
          db.run('DELETE FROM tasks WHERE id = ?', [id]);
        }
      }),
    routine: (id, date) => findRoutine(db, id, date),
    addRoutine: (routine) => insertRoutine(db, routine),
    endRoutine: (id, date, next) => {
      let undo = () => {};
      inTransaction(db, () => {
        undo = endRoutine(db, id, date, next);
      });
      return () => inTransaction(db, undo);
    },
    inbox: () => inboxTasks(db),
    keep: (item) => keepInInbox(db, item),
    drop: (id) => dropFromInbox(db, id),
    plan: (date, task) =>
      inTransaction(db, () => {
        dropFromInbox(db, task.id);
        saveTask(date, task);
      }),
    unplan: (item) =>
      inTransaction(db, () => {
        db.run('DELETE FROM tasks WHERE id = ?', [item.id]);
        keepInInbox(db, item);
      }),
  };
}
