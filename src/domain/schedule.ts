import type { Span } from './layout.ts';
import { clamp, DAY_MINUTES } from './time.ts';

export const DEFAULT_DURATION = 30;
/** Lengths to choose from, in minutes. */
export const DURATIONS = [15, 30, 45, 60, 90, 120] as const;
const START_STEP = 15;

/** Keeps the whole task inside the day. */
export function fitStart(start: number, duration: number): number {
  return clamp(start, 0, DAY_MINUTES - duration);
}

/** The quarter hour that was tapped. */
export function startAt(minute: number, duration: number = DEFAULT_DURATION): number {
  return fitStart(Math.floor(minute / START_STEP) * START_STEP, duration);
}

/**
 * The first gap from now on that fits the task, starting on a quarter hour where
 * it can. If the rest of the day is full, it starts at the next quarter hour.
 */
export function nextFreeStart(
  spans: readonly Span[],
  now: number,
  duration: number = DEFAULT_DURATION,
): number {
  const earliest = Math.ceil(now / START_STEP) * START_STEP;
  let start = earliest;
  for (const span of [...spans].sort((a, b) => a.start - b.start)) {
    if (span.start >= start + duration) break;
    start = Math.max(start, span.start + span.duration);
  }
  return start + duration <= DAY_MINUTES ? start : fitStart(earliest, duration);
}

/** How far into a task the time is, or 0 when it isn't happening now. */
export function minutesInto(span: Omit<Span, 'id'>, now: number): number {
  const elapsed = now - span.start;
  return elapsed > 0 && elapsed < span.duration ? elapsed : 0;
}
