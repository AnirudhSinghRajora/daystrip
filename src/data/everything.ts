import type { Everything } from '../domain/everything.ts';
import type { Database } from './database.ts';
import { inboxTasks, keepInInbox } from './inbox.ts';
import { insertRoutine, leaveOut, routinesFrom } from './routines.ts';
import { saveTask, toTask } from './tasks.ts';

/** Before any date. */
const ALWAYS = '';

export function readEverything(db: Database): Everything {
  const except = new Map<string, string[]>();
  for (const row of db.all('SELECT * FROM routine_exceptions ORDER BY date', [])) {
    const id = String(row.routine_id);
    except.set(id, [...(except.get(id) ?? []), String(row.date)]);
  }
  return {
    tasks: db
      .all('SELECT * FROM tasks ORDER BY date, start, id', [])
      .map((row) => ({ ...toTask(row), date: String(row.date) })),
    routines: routinesFrom(db, ALWAYS).map((routine) => ({
      ...routine,
      except: except.get(routine.id) ?? [],
    })),
    inbox: inboxTasks(db),
  };
}

/** Run it in a transaction, so a failure can't leave the app empty. */
export function replaceEverything(db: Database, { tasks, routines, inbox }: Everything) {
  for (const table of ['tasks', 'routines', 'routine_exceptions', 'inbox']) {
    db.exec(`DELETE FROM ${table}`);
  }
  for (const { except, ...routine } of routines) {
    insertRoutine(db, routine);
    for (const date of except) leaveOut(db, { id: routine.id, date });
  }
  for (const { date, ...task } of tasks) saveTask(db, date, task);
  for (const item of inbox) keepInInbox(db, item);
}
