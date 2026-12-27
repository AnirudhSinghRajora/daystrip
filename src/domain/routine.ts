import { addDays, daysBetween, type LocalDate, noonOf } from './day.ts';
import { unticked } from './steps.ts';
import type { Task } from './task.ts';

/** 0 is Sunday, as in `Date`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Every so many days, or on chosen days of the week. */
export type Repeat = { every: number } | { weekdays: readonly Weekday[] };

/** A repeating task. It is kept as a rule, and each day's task is made from it when needed. */
export interface Routine extends Omit<Task, 'done' | 'routine'> {
  repeat: Repeat;
  /** The first day it can fall on, which `every` also counts from. */
  from: LocalDate;
  /** The last day it can fall on, or null if it goes on. */
  until: LocalDate | null;
}

export const weekdayOf = (date: LocalDate) => noonOf(date).getDay() as Weekday;

export function occursOn({ repeat, from, until }: Routine, date: LocalDate): boolean {
  if (date < from || (until !== null && date > until)) return false;
  return 'every' in repeat
    ? daysBetween(from, date) % repeat.every === 0
    : repeat.weekdays.includes(weekdayOf(date));
}

/** The first day it falls on, from this date on. */
export function nextDay(routine: Routine, from: LocalDate): LocalDate | null {
  const { repeat } = routine;
  // It falls at least once in this many days, unless it has ended.
  const cycle = 'every' in repeat ? repeat.every : 7;
  let date = from > routine.from ? from : routine.from;
  for (let tried = 0; tried < cycle; tried += 1) {
    if (occursOn(routine, date)) return date;
    date = addDays(date, 1);
  }
  return null;
}

/** The task a routine makes for a day. Its id is always the same, so it can be saved later. */
export function taskFor(routine: Routine, date: LocalDate): Task {
  const { repeat, from, until, id, ...task } = routine;
  const steps = unticked(task.steps);
  return { ...task, steps, id: `${id}@${date}`, done: false, routine: { id, date } };
}

export function sameRepeat(a: Repeat | null, b: Repeat | null): boolean {
  if (!a || !b) return a === b;
  if ('every' in a) return 'every' in b && a.every === b.every;
  return (
    'weekdays' in b &&
    a.weekdays.length === b.weekdays.length &&
    a.weekdays.every((day) => b.weekdays.includes(day))
  );
}
