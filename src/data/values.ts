import { TASK_COLORS, TASK_ICONS } from '../domain/task.ts';

/** A value this version doesn't know becomes the first choice, so the task still shows. */
function known<T extends string>(options: readonly [T, ...T[]], value: unknown): T {
  return options.find((option) => option === value) ?? options[0];
}

export const knownIcon = (value: unknown) => known(TASK_ICONS, value);
export const knownColor = (value: unknown) => known(TASK_COLORS, value);
export const minutesOrNull = (value: unknown) => (value === null ? null : Number(value));
