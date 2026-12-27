import type { Step } from './task.ts';

export const toggleStep = (steps: readonly Step[], index: number): readonly Step[] =>
  steps.map((step, at) => (at === index ? { ...step, done: !step.done } : step));

/** Ready for another day. */
export const unticked = (steps: readonly Step[]): readonly Step[] =>
  steps.map(({ title }) => ({ title, done: false }));

/** Without the empty lines that writing a list leaves behind. */
export const tidySteps = (steps: readonly Step[]): readonly Step[] =>
  steps.map(({ title, done }) => ({ title: title.trim(), done })).filter(({ title }) => title);

/** Null when there is nothing to count. */
export function progressOf(steps: readonly Step[]): { done: number; total: number } | null {
  return steps.length > 0
    ? { done: steps.filter(({ done }) => done).length, total: steps.length }
    : null;
}

/**
 * Where to start a list that has room for only some steps: one before the first that is
 * left, so a step ticked by mistake is still there to untick.
 */
export function firstShown(steps: readonly Step[], room: number): number {
  const left = steps.findIndex(({ done }) => !done);
  const from = left === -1 ? steps.length : left - 1;
  return Math.max(0, Math.min(from, steps.length - room));
}
