import type { InboxTask } from '../domain/inbox.ts';
import type { Database } from './database.ts';
import { fromSteps, knownColor, knownIcon, minutesOrNull, toSteps } from './values.ts';

/** Newest first. */
export const inboxTasks = (db: Database): InboxTask[] =>
  db.all('SELECT * FROM inbox ORDER BY added DESC, id', []).map((row) => ({
    id: String(row.id),
    title: String(row.title),
    icon: knownIcon(row.icon),
    color: knownColor(row.color),
    duration: Number(row.duration),
    remind: minutesOrNull(row.remind),
    note: String(row.note),
    steps: toSteps(row.steps),
    added: Number(row.added),
  }));

export const keepInInbox = (db: Database, item: InboxTask) =>
  db.run(
    `INSERT OR REPLACE INTO inbox (id, title, icon, color, duration, remind, note, steps, added)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.title,
      item.icon,
      item.color,
      item.duration,
      item.remind,
      item.note,
      fromSteps(item.steps),
      item.added,
    ],
  );

export const dropFromInbox = (db: Database, id: string) =>
  db.run('DELETE FROM inbox WHERE id = ?', [id]);
