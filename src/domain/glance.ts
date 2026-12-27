import { addDays, type LocalDate } from './day.ts';
import { currentTask } from './focus.ts';
import type { Task } from './task.ts';
import { DAY_MINUTES } from './time.ts';

export interface Ahead {
  task: Task;
  tomorrow: boolean;
}

/** What a look at the day shows from one moment until the next glance begins. */
export interface Glance {
  date: LocalDate;
  /** Wall-clock minutes since midnight. */
  at: number;
  current: Task | null;
  /** What comes after, soonest first. No more than a widget has room for. */
  ahead: readonly Ahead[];
  /** Whether the day has any tasks, done or not. */
  planned: boolean;
}

/** Tasks shown at once, counting the current one. */
const ROOM = 2;

const unfinished = (tasks: readonly Task[]) =>
  tasks
    .filter((task) => !task.done)
    .sort((a, b) => a.start - b.start || a.duration - b.duration || (a.id < b.id ? -1 : 1));

const same = (a: Glance, b: Glance) =>
  a.date === b.date &&
  a.current === b.current &&
  a.ahead.length === b.ahead.length &&
  a.ahead.every(({ task }, index) => task === b.ahead[index]?.task);

/**
 * Everything a widget will show over the coming days, so it can follow the day while the
 * app is closed. Each day starts with a glance at midnight.
 */
export function glancesFrom(
  days: ReadonlyMap<LocalDate, readonly Task[]>,
  from: LocalDate,
  count: number,
): Glance[] {
  const glances: Glance[] = [];
  for (let day = 0; day < count; day++) {
    const date = addDays(from, day);
    const tasks = days.get(date) ?? [];
    const open = unfinished(tasks);
    const [first] = unfinished(days.get(addDays(date, 1)) ?? []);
    const moments = new Set([
      0,
      ...open.flatMap(({ start, duration }) => [start, start + duration]),
    ]);

    for (const at of [...moments].sort((a, b) => a - b)) {
      if (at >= DAY_MINUTES) break;
      const current = currentTask(open, at);
      const later = open
        .filter(({ start }) => start > at)
        .map((task) => ({ task, tomorrow: false }));
      // The evening is when tomorrow starts to matter.
      const ahead = later.length > 0 || !first ? later : [{ task: first, tomorrow: true }];
      const glance: Glance = {
        date,
        at,
        current,
        ahead: ahead.slice(0, current ? ROOM - 1 : ROOM),
        planned: tasks.length > 0,
      };
      const last = glances.at(-1);
      if (!last || !same(last, glance)) glances.push(glance);
    }
  }
  return glances;
}
