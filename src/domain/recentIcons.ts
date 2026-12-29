import { TASK_ICONS, type TaskIcon } from './icons.ts';

/** Two rows on most phones. */
const MOST = 14;

/** Puts the icon that was just chosen first. */
export const withRecent = (recent: readonly TaskIcon[], icon: TaskIcon): TaskIcon[] =>
  [icon, ...recent.filter((other) => other !== icon)].slice(0, MOST);

/** Reads what `writeRecent` made. Anything it doesn't know is left out. */
export function readRecent(text: string | null): TaskIcon[] {
  const names = new Set((text ?? '').split(' '));
  const known = new Set<string>(TASK_ICONS);
  return [...names].filter((name): name is TaskIcon => known.has(name)).slice(0, MOST);
}

export const writeRecent = (recent: readonly TaskIcon[]) => recent.join(' ');
