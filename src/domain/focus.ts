import type { Task } from './task.ts';
import { clamp, DAY_MINUTES } from './time.ts';

/** How much longer a task gets each time it is asked for. */
export const EXTRA_MINUTES = 5;

const endOf = ({ start, duration }: Task) => start + duration;

/** The unfinished task happening now. If several are, the one that began last. */
export function currentTask(tasks: readonly Task[], now: number): Task | null {
  const happening = tasks.filter((task) => !task.done && task.start <= now && now < endOf(task));
  const [first] = happening.sort((a, b) => b.start - a.start || endOf(a) - endOf(b));
  return first ?? null;
}

/** The first unfinished task still to start, other than this one. */
export function nextTask(tasks: readonly Task[], current: Task, now: number): Task | null {
  const ahead = tasks.filter((task) => !task.done && task.id !== current.id && task.start > now);
  const [first] = ahead.sort((a, b) => a.start - b.start || endOf(a) - endOf(b));
  return first ?? null;
}

export function secondsSinceMidnight(now: Date): number {
  return (now.getHours() * 60 + now.getMinutes()) * 60 + now.getSeconds();
}

/** Never less than none, or more than the whole task. */
export function secondsLeft(task: Task, nowInSeconds: number): number {
  return clamp(endOf(task) * 60 - nowInSeconds, 0, task.duration * 60);
}

/** Whole minutes, rounded up, so it says 1 until the last one starts. Then every second counts. */
export function shownSeconds(left: number): number {
  return left > 60 ? Math.ceil(left / 60) * 60 : left;
}

/**
 * The duration that gives a task a little longer: from its end, or from now once that has
 * passed. It stops at midnight, and returns the same duration if there is no more room.
 */
export function longerDuration(task: Task, now: number): number {
  const end = Math.max(endOf(task), now) + EXTRA_MINUTES;
  return Math.max(Math.min(end, DAY_MINUTES) - task.start, task.duration);
}
