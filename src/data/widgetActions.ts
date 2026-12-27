import type { LocalDate } from '../domain/day.ts';
import { planned, unplanned } from '../domain/inbox.ts';
import type { TaskStore } from './taskStore.ts';

/** Something done on a home screen widget while the app was away. */
export interface WidgetAction {
  key: string;
  kind: 'done' | 'undone' | 'last' | 'place' | 'unplace';
  /** The task it is about. */
  id: string;
  date: LocalDate;
  /** The new length for `last`, the start for `place`. */
  minutes: number;
}

/**
 * Saves what was done on the widgets. Doing it twice changes nothing more, so nothing is
 * lost or doubled if the app stops halfway. Tasks that are gone by now are left alone.
 */
export function applyWidgetActions(store: TaskStore, actions: readonly WidgetAction[]) {
  for (const { kind, id, date, minutes } of actions) {
    if (kind === 'place') {
      const item = store.inbox().find((waiting) => waiting.id === id);
      if (item) store.plan(date, planned(item, minutes));
      continue;
    }
    const task = store.tasksOn(date).find((other) => other.id === id);
    if (!task) continue;
    if (kind === 'unplace') store.unplan(unplanned(task, Date.now()));
    else if (kind === 'last') store.save(date, [{ ...task, duration: minutes }]);
    else store.save(date, [{ ...task, done: kind === 'done' }]);
  }
}
