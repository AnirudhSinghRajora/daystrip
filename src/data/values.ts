import { TASK_ICONS, type TaskIcon } from '../domain/icons.ts';
import { type Step, TASK_COLORS } from '../domain/task.ts';

/** A value this version doesn't know becomes the first choice, so the task still shows. */
function known<T extends string>(options: readonly [T, ...T[]], value: unknown): T {
  return options.find((option) => option === value) ?? options[0];
}

const icons = new Set<unknown>(TASK_ICONS);
const isIcon = (value: unknown): value is TaskIcon => icons.has(value);
export const knownIcon = (value: unknown): TaskIcon => (isIcon(value) ? value : 'circle');
export const knownColor = (value: unknown) => known(TASK_COLORS, value);
export const minutesOrNull = (value: unknown) => (value === null ? null : Number(value));

/**
 * Steps are kept as JSON beside their task, because they are always read with it. A list
 * that can't be read becomes empty, so the task itself still shows.
 */
export function toSteps(value: unknown): readonly Step[] {
  try {
    const list: unknown = JSON.parse(String(value));
    if (!Array.isArray(list)) return [];
    return list.map((step) => ({ title: String(step.title), done: step.done === true }));
  } catch {
    return [];
  }
}
export const fromSteps = (steps: readonly Step[]) =>
  JSON.stringify(steps.map(({ title, done }) => ({ title, done })));
